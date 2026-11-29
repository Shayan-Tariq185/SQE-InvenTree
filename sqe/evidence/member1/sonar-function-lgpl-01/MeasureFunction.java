import java.nio.file.Files;
import java.nio.file.Path;
import org.sonar.python.parser.PythonParser;
import org.sonar.python.tree.PythonTreeMaker;
import org.sonar.python.metrics.ComplexityVisitor;
import org.sonar.plugins.python.api.tree.FileInput;
import org.sonar.plugins.python.api.tree.FunctionDef;

public class MeasureFunction {
  private static int measure(String source) {
    FileInput tree = new PythonTreeMaker().fileInput(PythonParser.create().parse(source));
    return ComplexityVisitor.complexity((FunctionDef) tree.statements().statements().get(0));
  }
  public static void main(String[] args) throws Exception {
    int basic = measure("def f():\n    pass\n");
    int condition = measure("def f(a, b):\n    if a and b:\n        return True\n    return False\n");
    int catcher = measure("def f():\n    try:\n        pass\n    except Exception:\n        return False\n    return True\n");
    if (basic != 1 || condition != 3) throw new IllegalStateException("Analyzer calibration failed");
    int actual = measure(Files.readString(Path.of(args[0])));
    System.out.println("{\"tool\":\"Official SonarPython ComplexityVisitor\",\"version\":\"4.20.0.16410\",\"function\":\"SalesOrderShipment.check_can_complete\",\"complexity\":"+actual+",\"calibration\":{\"straightLine\":"+basic+",\"ifAnd\":"+condition+",\"catchOnly\":"+catcher+"}}");
  }
}
