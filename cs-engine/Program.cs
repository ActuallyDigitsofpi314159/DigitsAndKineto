// The C# engine Code Lab runs in the browser: Roslyn compiles the program, .NET runs it.
using System.Diagnostics;
using System.Reflection;
using Microsoft.CodeAnalysis.Emit;
using System.Runtime.InteropServices.JavaScript;
using System.Text;
using System.Text.Json;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.Text;

public partial class DkEngine
{
    static readonly List<MetadataReference> References = new();

    public static void Main() { }

    [JSImport("globalThis.dkCsWrite")]
    internal static partial void JsWrite(string text, bool isError);

    [JSExport]
    internal static void AddReference(byte[] image) => References.Add(MetadataReference.CreateFromImage(image));

    [JSExport]
    internal static string Info() =>
        "C# " + LanguageVersion.Latest.MapSpecifiedToEffectiveVersion().ToDisplayString() + " / .NET " + Environment.Version;

    class Out : TextWriter
    {
        readonly bool error;
        public Out(bool error) { this.error = error; }
        public override Encoding Encoding => Encoding.UTF8;
        public override void Write(char value) => JsWrite(value.ToString(), error);
        public override void Write(string value) { if (!string.IsNullOrEmpty(value)) JsWrite(value, error); }
        public override void Write(char[] buffer, int index, int count) => Write(new string(buffer, index, count));
    }

    [JSExport]
    internal static async Task<string> Run(string code, string input)
    {
        var parse = new CSharpParseOptions(LanguageVersion.Latest);
        var usings = "global using System; global using System.IO; global using System.Linq; global using System.Collections.Generic; global using System.Threading.Tasks;";
        var trees = new[]
        {
            CSharpSyntaxTree.ParseText(SourceText.From(code, Encoding.UTF8), parse, "Program.cs"),
            CSharpSyntaxTree.ParseText(SourceText.From(usings, Encoding.UTF8), parse, "Usings.cs"),
        };
        var compilation = CSharpCompilation.Create("Program", trees, References,
            new CSharpCompilationOptions(OutputKind.ConsoleApplication, concurrentBuild: false, allowUnsafe: true));

        using var pe = new MemoryStream();
        using var pdb = new MemoryStream();   // for the line a crash happened on
        var result = compilation.Emit(pe, pdb, options: new EmitOptions(debugInformationFormat: DebugInformationFormat.PortablePdb));
        if (!result.Success)
        {
            var errors = result.Diagnostics.Where(d => d.Severity == DiagnosticSeverity.Error).Take(20).Select(d => new
            {
                line = d.Location.IsInSource ? d.Location.GetLineSpan().StartLinePosition.Line + 1 : 0,
                message = d.Id + ": " + d.GetMessage(),
            });
            return JsonSerializer.Serialize(new { errors });
        }

        // The compiler's own entry point blocks on async Main, which a browser cannot do,
        // so call the method the person wrote and await it here.
        var symbol = compilation.GetEntryPoint(default);
        var type = symbol.ContainingType;
        var name = type.MetadataName;
        for (var outer = type.ContainingType; outer != null; outer = outer.ContainingType) name = outer.MetadataName + "+" + name;
        if (!type.ContainingNamespace.IsGlobalNamespace) name = type.ContainingNamespace.ToDisplayString() + "." + name;

        Console.SetOut(new Out(false));
        Console.SetError(new Out(true));
        Console.SetIn(new StringReader(input ?? ""));
        try
        {
            var method = Assembly.Load(pe.ToArray(), pdb.ToArray()).GetType(name, true)
                .GetMethods(BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic)
                .First(m => m.Name == symbol.MetadataName && m.GetParameters().Length == symbol.Parameters.Length);
            var args = symbol.Parameters.Length == 0 ? null : new object[] { Array.Empty<string>() };
            var value = method.Invoke(null, BindingFlags.DoNotWrapExceptions, null, args, null);
            if (value is Task task) await task;
            return "{}";
        }
        catch (Exception e)
        {
            var line = new StackTrace(e, true).GetFrames()
                .Where(f => f.GetFileName()?.EndsWith("Program.cs") == true)
                .Select(f => f.GetFileLineNumber()).FirstOrDefault(n => n > 0);
            var message = e is PlatformNotSupportedException
                ? "That isn't available in the browser (Console colors and ReadKey are two examples)."
                : e.GetType().Name + ": " + e.Message;
            return JsonSerializer.Serialize(new { crash = message, line, trace = e.StackTrace });
        }
    }
}
