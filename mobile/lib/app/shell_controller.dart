import 'package:material_ui/material_ui.dart';

class ShellController extends ChangeNotifier {
  int tab = 0;
  String category = 'todas';
  String query = '';
  int catalogToken = 0;

  void go(int index) {
    tab = index;
    notifyListeners();
  }

  void openCatalog({String category = 'todas', String query = ''}) {
    this.category = category;
    this.query = query;
    catalogToken += 1;
    tab = 1;
    notifyListeners();
  }
}

class ShellScope extends InheritedNotifier<ShellController> {
  const ShellScope(
      {super.key, required ShellController controller, required super.child})
      : super(notifier: controller);

  static ShellController of(BuildContext context) {
    final scope = context.dependOnInheritedWidgetOfExactType<ShellScope>();
    assert(scope != null, 'ShellScope no está en el árbol');
    return scope!.notifier!;
  }
}
