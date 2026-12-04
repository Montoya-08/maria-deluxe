import 'package:material_ui/material_ui.dart';

import 'app/md_app.dart';
import 'app/store_scope.dart';
import 'core/theme.dart';
import 'services/app_store.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final store = await AppStore.bootstrap();
  runApp(MariaDeluxeApp(store: store));
}

class MariaDeluxeApp extends StatelessWidget {
  final AppStore store;

  const MariaDeluxeApp({super.key, required this.store});

  @override
  Widget build(BuildContext context) {
    return StoreScope(
      store: store,
      child: MaterialApp(
        title: 'María Deluxe',
        debugShowCheckedModeBanner: false,
        theme: buildMdTheme(),
        home: const SplashGate(),
      ),
    );
  }
}
