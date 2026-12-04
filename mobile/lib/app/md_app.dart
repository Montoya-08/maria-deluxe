import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart' show MaxLengthEnforcement;

import '../core/formatters.dart';
import '../core/theme.dart';
import '../models/catalog.dart';
import '../models/commerce.dart';
import '../services/app_store.dart';
import '../services/payment_gateway.dart';
import '../widgets/category_3d_showcase.dart';
import '../widgets/beauty_salon_game.dart';
import 'shell_controller.dart';
import 'store_scope.dart';

class SplashGate extends StatefulWidget {
  const SplashGate({super.key});
  @override
  State<SplashGate> createState() => _SplashGateState();
}

class _SplashGateState extends State<SplashGate> {
  @override
  void initState() {
    super.initState();
    Future<void>.delayed(const Duration(milliseconds: 450), () {
      if (mounted) {
        Navigator.of(context).pushReplacement(
          MaterialPageRoute(builder: (_) => const StoreShell()),
        );
      }
    });
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        body: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Image.asset(
                'assets/images/md-logo.png',
                width: 142,
                height: 92,
                fit: BoxFit.contain,
                semanticLabel: 'María Deluxe',
              ),
            ],
          ),
        ),
      );
}

class StoreShell extends StatefulWidget {
  const StoreShell({super.key});
  @override
  State<StoreShell> createState() => _StoreShellState();
}

class _StoreShellState extends State<StoreShell> {
  final shell = ShellController();
  final _searchController = TextEditingController();
  final _searchFocus = FocusNode();
  bool _searchOpen = false;

  void _openSearch() {
    setState(() {
      _searchOpen = true;
      _searchController.text = shell.query;
    });
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted && _searchOpen) _searchFocus.requestFocus();
    });
  }

  void _closeSearch() {
    _searchFocus.unfocus();
    setState(() {
      _searchOpen = false;
      _searchController.clear();
    });
  }

  void _submitSearch(String value) {
    final query = value.length > 100 ? value.substring(0, 100) : value;
    _searchFocus.unfocus();
    setState(() => _searchOpen = false);
    shell.openCatalog(query: query.trim());
  }

  @override
  void dispose() {
    _searchController.dispose();
    _searchFocus.dispose();
    shell.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    return ShellScope(
      controller: shell,
      child: AnimatedBuilder(
        animation: shell,
        builder: (context, _) {
          final pages = [
            const HomePage(),
            CatalogPage(
              token: shell.catalogToken,
              category: shell.category,
              query: shell.query,
            ),
            const CartPage(),
            const FavoritesPage(),
            const AccountPage(),
          ];
          return Scaffold(
            appBar: AppBar(
              title: _searchOpen
                  ? TextField(
                      controller: _searchController,
                      focusNode: _searchFocus,
                      maxLength: 100,
                      maxLengthEnforcement: MaxLengthEnforcement.enforced,
                      textInputAction: TextInputAction.search,
                      onSubmitted: _submitSearch,
                      decoration: const InputDecoration(
                        hintText: 'Buscar productos…',
                        counterText: '',
                        border: InputBorder.none,
                        isDense: true,
                      ),
                    )
                  : GestureDetector(
                      onTap: () => shell.go(0),
                      child: Image.asset(
                        'assets/images/md-logo.png',
                        width: 58,
                        height: 40,
                        fit: BoxFit.contain,
                        semanticLabel: 'María Deluxe',
                      ),
                    ),
              actions: [
                if (_searchOpen)
                  IconButton(
                    tooltip: 'Cerrar búsqueda',
                    onPressed: _closeSearch,
                    icon: const Icon(Icons.close),
                  )
                else
                  IconButton(
                    tooltip: 'Buscar',
                    onPressed: _openSearch,
                    icon: const Icon(Icons.search),
                  ),
                IconButton(
                  tooltip: 'María Deluxe: Beauty Salon',
                  onPressed: () => openBeautySalon(context),
                  icon: const Icon(Icons.spa_outlined),
                ),
                IconButton(
                  tooltip: 'Bolsa',
                  onPressed: () => shell.go(2),
                  icon: Badge(
                    label: Text('${store.cartCount}'),
                    isLabelVisible: store.cartCount > 0,
                    child: const Icon(Icons.shopping_bag_outlined),
                  ),
                ),
              ],
            ),
            body: IndexedStack(index: shell.tab, children: pages),
            bottomNavigationBar: NavigationBar(
              selectedIndex: shell.tab,
              onDestinationSelected: shell.go,
              destinations: const [
                NavigationDestination(
                  icon: Icon(Icons.home_outlined),
                  selectedIcon: Icon(Icons.home),
                  label: 'Inicio',
                ),
                NavigationDestination(
                  icon: Icon(Icons.storefront_outlined),
                  selectedIcon: Icon(Icons.storefront),
                  label: 'Catálogo',
                ),
                NavigationDestination(
                  icon: Icon(Icons.shopping_bag_outlined),
                  selectedIcon: Icon(Icons.shopping_bag),
                  label: 'Bolsa',
                ),
                NavigationDestination(
                  icon: Icon(Icons.favorite_border),
                  selectedIcon: Icon(Icons.favorite),
                  label: 'Favoritos',
                ),
                NavigationDestination(
                  icon: Icon(Icons.person_outline),
                  selectedIcon: Icon(Icons.person),
                  label: 'Cuenta',
                ),
              ],
            ),
          );
        },
      ),
    );
  }
}

String cop(int amount) =>
    '\$${amount.toString().replaceAllMapped(RegExp(r'\B(?=(\d{3})+(?!\d))'), (_) => '.')} COP';
void toast(BuildContext context, String text) =>
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(text)));
void openProduct(BuildContext context, Product product) => Navigator.push(
      context,
      MaterialPageRoute(builder: (_) => ProductPage(product: product)),
    );
void openBeautySalon(BuildContext context) => Navigator.push(
      context,
      MaterialPageRoute(builder: (_) => const BeautySalonGamePage()),
    );

class SectionTitle extends StatelessWidget {
  final String eyebrow, title;
  const SectionTitle(this.eyebrow, this.title, {super.key});
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(bottom: 16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(eyebrow.toUpperCase(), style: labelStyle()),
            const SizedBox(height: 5),
            Text(title, style: serifStyle(size: 34)),
          ],
        ),
      );
}

class ProductImage extends StatelessWidget {
  final Product product;
  final double height;
  const ProductImage(this.product, {super.key, this.height = 160});
  @override
  Widget build(BuildContext context) => ClipRRect(
        borderRadius: BorderRadius.circular(16),
        child: SizedBox(
          height: height,
          width: double.infinity,
          child: Image.network(
            product.image,
            fit: BoxFit.cover,
            loadingBuilder: (context, child, progress) => progress == null
                ? child
                : Container(
                    color: MdColors.beige,
                    alignment: Alignment.center,
                    child: const Icon(Icons.spa_outlined,
                        size: 42, color: MdColors.goldDeep),
                  ),
            errorBuilder: (_, __, ___) => Container(
              color: MdColors.beige,
              child: const Icon(
                Icons.spa_outlined,
                size: 52,
                color: MdColors.goldDeep,
              ),
            ),
          ),
        ),
      );
}

class ProductCard extends StatelessWidget {
  final Product product;
  const ProductCard(this.product, {super.key});
  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    return GestureDetector(
      onTap: () => openProduct(context, product),
      child: Card(
        clipBehavior: Clip.antiAlias,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Stack(
              children: [
                ProductImage(product, height: 150),
                Positioned(
                  right: 6,
                  top: 6,
                  child: IconButton.filledTonal(
                    onPressed: () => store.toggleFavorite(product.id),
                    icon: Icon(
                      store.isFavorite(product.id)
                          ? Icons.favorite
                          : Icons.favorite_border,
                      color: MdColors.roseDeep,
                    ),
                  ),
                ),
              ],
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(12, 10, 12, 12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(product.brand.toUpperCase(), style: labelStyle(size: 9)),
                  const SizedBox(height: 4),
                  Text(
                    product.name,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontWeight: FontWeight.w600,
                      fontSize: 13,
                    ),
                  ),
                  const SizedBox(height: 5),
                  Text(
                    cop(product.priceCop),
                    style: const TextStyle(
                      fontWeight: FontWeight.w700,
                      color: MdColors.goldDeep,
                    ),
                  ),
                  const SizedBox(height: 8),
                  SizedBox(
                    width: double.infinity,
                    child: OutlinedButton(
                      onPressed: () {
                        final error = store.addToCart(product);
                        toast(context, error ?? 'Agregado a tu bolsa');
                      },
                      child: const Text('AGREGAR'),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class HomePage extends StatefulWidget {
  const HomePage({super.key});
  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  final email = TextEditingController();
  bool _showCategory3D = false;
  @override
  void dispose() {
    email.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    final shell = ShellScope.of(context);
    final featured = store.products
        .where((p) => p.isFeatured || p.isBestseller)
        .take(8)
        .toList();
    return NotificationListener<ScrollNotification>(
      onNotification: (notification) {
        if (!_showCategory3D && notification.metrics.pixels > 240) {
          setState(() => _showCategory3D = true);
        }
        return false;
      },
      child: ListView(
        padding: const EdgeInsets.only(bottom: 30),
        children: [
          Container(
            margin: const EdgeInsets.all(16),
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: MdColors.beige,
              borderRadius: BorderRadius.circular(26),
              border: Border.all(color: MdColors.line),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('BELLEZA · CUIDADO · ESTILO', style: labelStyle()),
                const SizedBox(height: 12),
                Text('Resalta tu esencia.', style: serifStyle(size: 42)),
                const SizedBox(height: 8),
                const Text(
                  'Descubre maquillaje, cuidado personal y tus marcas favoritas en un solo lugar.',
                ),
                const SizedBox(height: 16),
                FilledButton(
                  onPressed: () => shell.openCatalog(),
                  child: const Text('EXPLORAR CATÁLOGO'),
                ),
                const SizedBox(height: 10),
                ClipRRect(
                  borderRadius: BorderRadius.circular(18),
                  child: Image.network(
                    store.products.isNotEmpty ? store.products.first.image : '',
                    height: 190,
                    width: double.infinity,
                    fit: BoxFit.cover,
                    loadingBuilder: (context, child, progress) =>
                        progress == null
                            ? child
                            : Container(
                                height: 190,
                                color: MdColors.pinkSoft,
                                alignment: Alignment.center,
                                child: const Icon(Icons.auto_awesome,
                                    size: 42, color: MdColors.roseDeep),
                              ),
                    errorBuilder: (_, __, ___) => Container(
                      height: 130,
                      color: MdColors.pinkSoft,
                      child: const Center(
                        child: Icon(
                          Icons.auto_awesome,
                          size: 48,
                          color: MdColors.roseDeep,
                        ),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
          Container(
            margin: const EdgeInsets.fromLTRB(16, 0, 16, 22),
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [Color(0xFFFFE6EF), Color(0xFFF0E5FF)],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              borderRadius: BorderRadius.circular(24),
              border: Border.all(color: const Color(0xFFEBC9E3)),
            ),
            child: Row(
              children: [
                Container(
                  width: 50,
                  height: 50,
                  decoration: BoxDecoration(
                    color: Colors.white.withValues(alpha: .8),
                    shape: BoxShape.circle,
                  ),
                  child: const Icon(Icons.face_retouching_natural,
                      color: Color(0xFF9B62B8), size: 28),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('SALÓN DE BELLEZA', style: labelStyle(size: 9)),
                      const SizedBox(height: 3),
                      Text('Beauty Salon', style: serifStyle(size: 22)),
                      const Text('Recibe, transforma y deslumbra ✨',
                          style: TextStyle(fontSize: 11)),
                    ],
                  ),
                ),
                const SizedBox(width: 6),
                FilledButton(
                  onPressed: () => openBeautySalon(context),
                  style: FilledButton.styleFrom(
                    backgroundColor: const Color(0xFF8E5AAA),
                    minimumSize: const Size(0, 42),
                    padding: const EdgeInsets.symmetric(horizontal: 14),
                  ),
                  child: const Text('JUGAR'),
                ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: SectionTitle('Descubre MD', 'Nuestras categorías'),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: LayoutBuilder(
              builder: (context, constraints) {
                const spacing = 12.0;
                final tileWidth = (constraints.maxWidth - spacing) / 2;
                final gridHeight = tileWidth / 0.8 * 4 + spacing * 3;
                return _showCategory3D
                    ? Category3DShowcase(
                        onCategorySelected: (slug) =>
                            shell.openCatalog(category: slug),
                      )
                    : SizedBox(height: gridHeight);
              },
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 24, 16, 0),
            child:
                SectionTitle('Selección para ti', 'Favoritos de la boutique'),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 12),
            child: GridView.builder(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: featured.length,
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                childAspectRatio: .52,
                crossAxisSpacing: 8,
                mainAxisSpacing: 8,
              ),
              itemBuilder: (_, i) => ProductCard(featured[i]),
            ),
          ),
          Container(
            margin: const EdgeInsets.all(16),
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: MdColors.charcoal,
              borderRadius: BorderRadius.circular(22),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'CÍRCULO MARÍA DELUXE',
                  style: labelStyle(color: MdColors.goldSoft),
                ),
                const SizedBox(height: 8),
                Text(
                  'Novedades y belleza en tu correo',
                  style: serifStyle(size: 27, color: Colors.white),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: email,
                  keyboardType: TextInputType.emailAddress,
                  decoration: const InputDecoration(
                    hintText: 'Tu correo electrónico',
                  ),
                ),
                const SizedBox(height: 10),
                FilledButton(
                  onPressed: () => toast(
                    context,
                    store.subscribeNewsletter(email.text) ??
                        '¡Gracias por suscribirte!',
                  ),
                  child: const Text('SUSCRIBIRME'),
                ),
              ],
            ),
          ),
          const Padding(
            padding: EdgeInsets.all(20),
            child: Text(
              'Productos seleccionados · Envíos a todo Colombia · Una experiencia especial',
              textAlign: TextAlign.center,
              style: TextStyle(color: MdColors.muted),
            ),
          ),
        ],
      ),
    );
  }
}

class CatalogPage extends StatefulWidget {
  final int token;
  final String category, query;
  const CatalogPage({
    super.key,
    required this.token,
    required this.category,
    required this.query,
  });
  @override
  State<CatalogPage> createState() => _CatalogPageState();
}

class _CatalogPageState extends State<CatalogPage> {
  late final search = TextEditingController(
    text: widget.query.length > 100
        ? widget.query.substring(0, 100)
        : widget.query,
  );
  String sort = 'Relevancia';
  @override
  void didUpdateWidget(covariant CatalogPage old) {
    super.didUpdateWidget(old);
    if (old.token != widget.token) {
      search.text = widget.query.length > 100
          ? widget.query.substring(0, 100)
          : widget.query;
    }
  }

  @override
  void dispose() {
    search.dispose();
    super.dispose();
  }

  static const _categoryGroups = <String, Set<String>>{
    'maquillaje': {
      'labiales',
      'bases',
      'correctores',
      'polvos',
      'rubores',
      'sombras',
      'mascaras-de-pestanas',
      'iluminadores',
    },
    'accesorios': {'brochas-y-accesorios'},
    'capilares': {'cabello'},
    'skin-care': {'skincare'},
    'corporales': {'corporales'},
    'bloqueadores': {'bloqueadores'},
    'unas': {'unas'},
    'ninos': {'ninos'},
  };

  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    final shell = ShellScope.of(context);
    var items = store.products
        .where(
          (p) =>
              (widget.category == 'todas' ||
                  (_categoryGroups[widget.category]?.contains(p.categorySlug) ??
                      p.categorySlug == widget.category)) &&
              ('${p.name} ${p.brand} ${p.shortDescription}'
                  .toLowerCase()
                  .contains(search.text.toLowerCase())),
        )
        .toList();
    if (sort == 'Precio menor') {
      {
        items.sort((a, b) => a.priceCop.compareTo(b.priceCop));
      }
    }
    if (sort == 'Más populares') {
      items.sort((a, b) => b.popularityScore.compareTo(a.popularityScore));
    }
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const SectionTitle('La boutique', 'Catálogo completo'),
        TextField(
          controller: search,
          maxLength: 100,
          maxLengthEnforcement: MaxLengthEnforcement.enforced,
          onChanged: (_) => setState(() {}),
          decoration: const InputDecoration(
            prefixIcon: Icon(Icons.search),
            hintText: 'Buscar productos, marcas…',
            counterText: '',
          ),
        ),
        const SizedBox(height: 10),
        SizedBox(
          height: 44,
          child: ListView(
            scrollDirection: Axis.horizontal,
            children: [
              ChoiceChip(
                label: const Text('Todas'),
                selected: widget.category == 'todas',
                selectedColor: MdColors.pinkSoft,
                labelStyle: TextStyle(
                  color: widget.category == 'todas'
                      ? MdColors.roseDeep
                      : MdColors.muted,
                ),
                onSelected: (_) => shell.openCatalog(),
              ),
              ...store.categories.map(
                (c) => Padding(
                  padding: const EdgeInsets.only(left: 7),
                  child: ChoiceChip(
                    label: Text(c.name),
                    selected: widget.category == c.slug,
                    selectedColor: MdColors.pinkSoft,
                    labelStyle: TextStyle(
                      color: widget.category == c.slug
                          ? MdColors.roseDeep
                          : MdColors.muted,
                    ),
                    onSelected: (_) => shell.openCatalog(category: c.slug),
                  ),
                ),
              ),
            ],
          ),
        ),
        Row(
          children: [
            Text('${items.length} productos'),
            const Spacer(),
            DropdownButton<String>(
              value: sort,
              items: const [
                'Relevancia',
                'Precio menor',
                'Más populares',
              ].map((s) => DropdownMenuItem(value: s, child: Text(s))).toList(),
              onChanged: (v) => setState(() => sort = v!),
            ),
          ],
        ),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          itemCount: items.length,
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 2,
            childAspectRatio: .52,
            crossAxisSpacing: 8,
            mainAxisSpacing: 8,
          ),
          itemBuilder: (_, i) => ProductCard(items[i]),
        ),
      ],
    );
  }
}

class ProductPage extends StatefulWidget {
  final Product product;
  const ProductPage({super.key, required this.product});
  @override
  State<ProductPage> createState() => _ProductPageState();
}

class _ProductPageState extends State<ProductPage> {
  ProductVariant? variant;
  int quantity = 1;
  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    final p = widget.product;
    return Scaffold(
      appBar: AppBar(
        title: Text(p.brand),
        actions: [
          IconButton(
            onPressed: () => store.toggleFavorite(p.id),
            icon: Icon(
              store.isFavorite(p.id) ? Icons.favorite : Icons.favorite_border,
            ),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(18),
        children: [
          ProductImage(p, height: 320),
          const SizedBox(height: 18),
          Text(p.brand.toUpperCase(), style: labelStyle()),
          Text(p.name, style: serifStyle(size: 32)),
          Text(
            cop(p.priceFor(variant)),
            style: const TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.bold,
              color: MdColors.goldDeep,
            ),
          ),
          const SizedBox(height: 10),
          Text(p.shortDescription),
          const SizedBox(height: 16),
          Text(p.description),
          if (p.variants.isNotEmpty) ...[
            const SizedBox(height: 18),
            const Text(
              'Selecciona tu tono',
              style: TextStyle(fontWeight: FontWeight.bold),
            ),
            Wrap(
              children: p.variants
                  .map(
                    (v) => Padding(
                      padding: const EdgeInsets.all(4),
                      child: ChoiceChip(
                        label: Text(v.name),
                        selected: variant?.id == v.id,
                        onSelected: (_) => setState(() => variant = v),
                      ),
                    ),
                  )
                  .toList(),
            ),
          ],
          const SizedBox(height: 18),
          Text('Ingredientes', style: serifStyle(size: 24)),
          Text(p.ingredients),
          const SizedBox(height: 12),
          Text('Modo de uso', style: serifStyle(size: 24)),
          Text(p.howToUse),
          const SizedBox(height: 12),
          Text(
            'Reseñas · ${p.rating} ★ (${p.reviewsCount})',
            style: serifStyle(size: 24),
          ),
          OutlinedButton.icon(
            onPressed: () => _openReviewDialog(context, store, p),
            icon: const Icon(Icons.rate_review_outlined),
            label: const Text('ESCRIBIR UNA RESEÑA'),
          ),
          ...store.reviewsFor(p.id).map(
                (r) => ListTile(
                  title: Text('${'★' * r.rating}  ${r.authorName}'),
                  subtitle: Text(r.comment),
                ),
              ),
          const SizedBox(height: 18),
          FilledButton(
            onPressed: () {
              final error = store.addToCart(
                p,
                variant: variant,
                quantity: quantity,
              );
              toast(context, error ?? 'Producto agregado a tu bolsa');
            },
            child: const Text('AGREGAR A MI BOLSA'),
          ),
        ],
      ),
    );
  }

  Future<void> _openReviewDialog(
    BuildContext context,
    AppStore store,
    Product product,
  ) async {
    final author = TextEditingController(text: store.user?.fullName ?? '');
    final comment = TextEditingController();
    var rating = 5;
    await showDialog<void>(
      context: context,
      builder: (dialogContext) => StatefulBuilder(
        builder: (context, setDialog) => AlertDialog(
          title: const Text('Tu reseña'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: author,
                decoration: const InputDecoration(labelText: 'Tu nombre'),
              ),
              DropdownButtonFormField<int>(
                initialValue: rating,
                decoration: const InputDecoration(labelText: 'Calificación'),
                items: [5, 4, 3, 2, 1]
                    .map(
                      (value) => DropdownMenuItem(
                        value: value,
                        child: Text('$value estrellas'),
                      ),
                    )
                    .toList(),
                onChanged: (value) => setDialog(() => rating = value ?? 5),
              ),
              TextField(
                controller: comment,
                maxLines: 3,
                decoration: const InputDecoration(
                  labelText: 'Cuéntanos tu experiencia',
                ),
              ),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(dialogContext),
              child: const Text('Cancelar'),
            ),
            FilledButton(
              onPressed: () {
                final error = store.addReview(
                  productId: product.id,
                  authorName: author.text,
                  rating: rating,
                  comment: comment.text,
                );
                if (error != null) {
                  toast(context, error);
                  return;
                }
                Navigator.pop(dialogContext);
                toast(context, 'Gracias por compartir tu opinión');
              },
              child: const Text('PUBLICAR'),
            ),
          ],
        ),
      ),
    );
    author.dispose();
    comment.dispose();
  }
}

class CartPage extends StatelessWidget {
  const CartPage({super.key});
  @override
  Widget build(BuildContext context) {
    final s = StoreScope.of(context);
    return ListView(
      padding: const EdgeInsets.all(18),
      children: [
        const SectionTitle('Tu selección', 'Mi bolsa'),
        if (s.cartEntries.isEmpty)
          const Center(
            child: Padding(
              padding: EdgeInsets.all(40),
              child: Text('Tu bolsa está esperando tus favoritos.'),
            ),
          ),
        ...s.cartEntries.asMap().entries.map((e) {
          final i = e.key;
          final x = e.value;
          return Card(
            child: ListTile(
              leading: SizedBox(
                width: 54,
                child: ProductImage(x.product, height: 54),
              ),
              title: Text(
                x.product.name,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
              subtitle: Text(
                '${cop(x.unitPriceCop)} · ${x.variant?.name ?? ''}',
              ),
              trailing: PopupMenuButton<int>(
                onSelected: (q) => s.updateCartQuantity(i, q),
                itemBuilder: (_) => [
                  for (var q = 1; q <= x.maxStock.clamp(1, 10); q++)
                    PopupMenuItem(value: q, child: Text('Cantidad $q')),
                ],
                child: Text('×${x.quantity}'),
              ),
            ),
          );
        }),
        if (s.cartEntries.isNotEmpty) ...[
          const SizedBox(height: 16),
          TextField(
            onSubmitted: (v) {
              final error = s.applyCoupon(v);
              toast(context, error ?? 'Cupón aplicado');
            },
            decoration: const InputDecoration(
              labelText: 'Código de descuento',
              prefixIcon: Icon(Icons.sell_outlined),
            ),
          ),
          const SizedBox(height: 12),
          _PriceRow('Subtotal', s.subtotalCop),
          _PriceRow('Descuento', -s.discountCop),
          _PriceRow(
            'Envío estimado',
            s.shippingCopFor(s.user?.department ?? ''),
          ),
          const Divider(),
          _PriceRow(
            'Total estimado',
            s.totalCopFor(s.user?.department ?? ''),
            bold: true,
          ),
          const SizedBox(height: 12),
          FilledButton(
            onPressed: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => const CheckoutPage()),
            ),
            child: const Text('CONTINUAR AL PAGO'),
          ),
        ],
      ],
    );
  }
}

class _PriceRow extends StatelessWidget {
  final String label;
  final int amount;
  final bool bold;
  const _PriceRow(this.label, this.amount, {this.bold = false});
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 4),
        child: Row(
          children: [
            Text(
              label,
              style: TextStyle(fontWeight: bold ? FontWeight.bold : null),
            ),
            const Spacer(),
            Text(
              cop(amount),
              style: TextStyle(fontWeight: bold ? FontWeight.bold : null),
            ),
          ],
        ),
      );
}

class FavoritesPage extends StatelessWidget {
  const FavoritesPage({super.key});
  @override
  Widget build(BuildContext context) {
    final s = StoreScope.of(context);
    final items = s.products.where((p) => s.isFavorite(p.id)).toList();
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const SectionTitle('Guardados', 'Mis favoritos'),
        if (items.isEmpty) const Text('Aún no tienes productos favoritos.'),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          itemCount: items.length,
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 2,
            childAspectRatio: .52,
            crossAxisSpacing: 8,
            mainAxisSpacing: 8,
          ),
          itemBuilder: (_, i) => ProductCard(items[i]),
        ),
      ],
    );
  }
}

class AccountPage extends StatefulWidget {
  const AccountPage({super.key});
  @override
  State<AccountPage> createState() => _AccountPageState();
}

class _AccountPageState extends State<AccountPage> {
  final form = GlobalKey<FormState>();
  final name = TextEditingController(),
      email = TextEditingController(),
      password = TextEditingController(),
      phone = TextEditingController(),
      city = TextEditingController(),
      department = TextEditingController(),
      address = TextEditingController();
  bool register = false;
  @override
  void dispose() {
    for (final c in [name, email, password, phone, city, department, address]) {
      c.dispose();
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = StoreScope.of(context);
    final user = s.user;
    if (user != null) {
      return ListView(
        padding: const EdgeInsets.all(18),
        children: [
          SectionTitle('Hola, ${user.fullName.split(' ').first}', 'Mi cuenta'),
          FilledButton.tonal(
            onPressed: () {
              name.text = user.fullName;
              phone.text = user.phone;
              department.text = user.department;
              city.text = user.city;
              address.text = user.address;
              showDialog(
                context: context,
                builder: (_) => AlertDialog(
                  title: const Text('Editar perfil'),
                  content: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      for (final pair in {
                        'Nombre': name,
                        'Celular': phone,
                        'Departamento': department,
                        'Ciudad': city,
                        'Dirección': address,
                      }.entries)
                        TextField(
                          controller: pair.value,
                          decoration: InputDecoration(labelText: pair.key),
                        ),
                    ],
                  ),
                  actions: [
                    TextButton(
                      onPressed: () => Navigator.pop(context),
                      child: const Text('Cancelar'),
                    ),
                    TextButton(
                      onPressed: () {
                        final e = s.updateProfile(
                          fullName: name.text,
                          phone: phone.text,
                          department: department.text,
                          city: city.text,
                          address: address.text,
                        );
                        Navigator.pop(context);
                        toast(context, e ?? 'Perfil actualizado');
                      },
                      child: const Text('Guardar'),
                    ),
                  ],
                ),
              );
            },
            child: const Text('EDITAR PERFIL'),
          ),
          if (s.isAdmin)
            FilledButton(
              onPressed: () => Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => const AdminPage()),
              ),
              child: const Text('PANEL ADMINISTRATIVO'),
            ),
          const SizedBox(height: 16),
          Text('Mis pedidos', style: serifStyle(size: 26)),
          if (s.myOrders.isEmpty) const Text('Tus pedidos aparecerán aquí.'),
          ...s.myOrders.map(
            (o) => ListTile(
              leading: const Icon(Icons.receipt_long),
              title: Text(o.reference),
              subtitle: Text('${o.status} · ${cop(o.totalCop)}'),
              onTap: () => Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => OrderPage(order: o)),
              ),
            ),
          ),
          OutlinedButton(
            onPressed: () {
              s.logout();
              setState(() {});
            },
            child: const Text('CERRAR SESIÓN'),
          ),
        ],
      );
    }
    return ListView(
      padding: const EdgeInsets.all(20),
      children: [
        SectionTitle('Círculo MD', register ? 'Crear cuenta' : 'Bienvenida'),
        Form(
          key: form,
          child: Column(
            children: [
              if (register)
                TextFormField(
                  controller: name,
                  decoration: const InputDecoration(
                    labelText: 'Nombre completo',
                  ),
                ),
              if (register) const SizedBox(height: 12),
              TextFormField(
                controller: email,
                decoration: const InputDecoration(
                  labelText: 'Correo electrónico',
                ),
              ),
              const SizedBox(height: 12),
              if (register)
                Column(
                  children: [
                    TextFormField(
                      controller: phone,
                      decoration: const InputDecoration(labelText: 'Celular'),
                    ),
                    const SizedBox(height: 12),
                  ],
                ),
              TextFormField(
                controller: password,
                obscureText: true,
                decoration: const InputDecoration(labelText: 'Contraseña'),
              ),
              const SizedBox(height: 14),
              FilledButton(
                onPressed: () {
                  final error = register
                      ? s.register(
                          fullName: name.text,
                          email: email.text,
                          password: password.text,
                          phone: phone.text,
                        )
                      : s.login(email.text, password.text);
                  if (error != null) {
                    toast(context, error);
                  } else {
                    setState(() {});
                  }
                },
                child: Text(register ? 'CREAR CUENTA' : 'INGRESAR'),
              ),
            ],
          ),
        ),
        TextButton(
          onPressed: () => setState(() => register = !register),
          child: Text(
            register ? 'Ya tengo cuenta · Ingresar' : 'Crear una cuenta',
          ),
        ),
      ],
    );
  }
}

class CheckoutPage extends StatefulWidget {
  const CheckoutPage({super.key});
  @override
  State<CheckoutPage> createState() => _CheckoutPageState();
}

class _CheckoutPageState extends State<CheckoutPage> {
  final name = TextEditingController(),
      email = TextEditingController(),
      phone = TextEditingController(),
      dept = TextEditingController(),
      city = TextEditingController(),
      address = TextEditingController(),
      document = TextEditingController(),
      card = TextEditingController(),
      holder = TextEditingController(),
      expiry = TextEditingController(),
      cvv = TextEditingController(),
      nequi = TextEditingController();
  String method = 'tarjeta', bank = 'Bancolombia';
  bool busy = false;
  @override
  void dispose() {
    for (final c in [
      name,
      email,
      phone,
      dept,
      city,
      address,
      document,
      card,
      holder,
      expiry,
      cvv,
      nequi,
    ]) {
      c.dispose();
    }
    super.dispose();
  }

  Widget field(String label, TextEditingController c, {TextInputType? type}) =>
      Padding(
        padding: const EdgeInsets.only(bottom: 9),
        child: TextField(
          controller: c,
          keyboardType: type,
          decoration: InputDecoration(labelText: label),
        ),
      );
  @override
  Widget build(BuildContext context) {
    final s = StoreScope.of(context);
    final user = s.user;
    if (user != null) {
      name.text = name.text.isEmpty ? user.fullName : name.text;
      email.text = email.text.isEmpty ? user.email : email.text;
      phone.text = phone.text.isEmpty ? user.phone : phone.text;
    }
    return Scaffold(
      appBar: AppBar(title: const Text('Finalizar compra')),
      body: ListView(
        padding: const EdgeInsets.all(18),
        children: [
          const SectionTitle('Entrega y pago', 'Tu pedido'),
          field('Nombre completo', name),
          field('Correo', email, type: TextInputType.emailAddress),
          field('Celular', phone, type: TextInputType.phone),
          field('Tipo y número de documento', document),
          field('Departamento', dept),
          field('Ciudad', city),
          field('Dirección', address),
          const SizedBox(height: 12),
          const Text(
            'Método de pago',
            style: TextStyle(fontWeight: FontWeight.bold),
          ),
          DropdownButtonFormField(
            initialValue: method,
            items: const [
              DropdownMenuItem(
                value: 'tarjeta',
                child: Text('Tarjeta de crédito o débito'),
              ),
              DropdownMenuItem(
                value: 'pse',
                child: Text('PSE · Transferencia'),
              ),
              DropdownMenuItem(value: 'nequi', child: Text('Nequi')),
            ],
            onChanged: (v) => setState(() => method = v!),
            decoration: const InputDecoration(),
          ),
          if (method == 'tarjeta') ...[
            const SizedBox(height: 12),
            field('Número de tarjeta', card, type: TextInputType.number),
            field('Titular', holder),
            Row(
              children: [
                Expanded(child: field('MM/AA', expiry)),
                const SizedBox(width: 10),
                Expanded(child: field('CVV', cvv, type: TextInputType.number)),
              ],
            ),
          ],
          if (method == 'pse') ...[
            DropdownButtonFormField(
              initialValue: bank,
              items: const [
                'Bancolombia',
                'Davivienda',
                'Banco de Bogotá',
                'BBVA Colombia',
                'Banco Popular',
                'Scotiabank Colpatria',
                'Banco Caja Social',
                'Banco Agrario',
              ].map((b) => DropdownMenuItem(value: b, child: Text(b))).toList(),
              onChanged: (v) => setState(() => bank = v!),
              decoration: const InputDecoration(labelText: 'Banco'),
            ),
            field('Documento', document),
          ],
          if (method == 'nequi')
            field('Celular Nequi', nequi, type: TextInputType.phone),
          const SizedBox(height: 16),
          _PriceRow('Total', s.totalCopFor(dept.text), bold: true),
          const SizedBox(height: 12),
          FilledButton(
            onPressed: busy
                ? null
                : () async {
                    final f = PaymentFormData(
                      method: method,
                      cardNumber: card.text,
                      cardholder: holder.text,
                      expiry: expiry.text,
                      cvv: cvv.text,
                      bank: bank,
                      pseDocument: document.text,
                      nequiPhone: nequi.text,
                    );
                    final errors = validatePaymentForm(
                      f,
                      s.totalCopFor(dept.text),
                    );
                    if (name.text.trim().length < 3 ||
                        !isValidEmail(email.text) ||
                        phone.text.trim().length < 10 ||
                        dept.text.isEmpty ||
                        city.text.isEmpty ||
                        address.text.isEmpty) {
                      toast(
                        context,
                        'Completa los datos de entrega y contacto.',
                      );
                      return;
                    }
                    if (errors.isNotEmpty) {
                      toast(context, errors.values.first);
                      return;
                    }
                    setState(() => busy = true);
                    final payment = await processPayment(
                      f,
                      s.totalCopFor(dept.text),
                    );
                    if (!mounted) return;
                    final order = s.createOrder(
                      customerName: name.text,
                      customerEmail: email.text,
                      customerPhone: phone.text,
                      documentType: 'CC',
                      documentNumber: document.text,
                      shippingDepartment: dept.text,
                      shippingCity: city.text,
                      shippingAddress: address.text,
                      shippingNotes: '',
                      payment: payment,
                    );
                    setState(() => busy = false);
                    Navigator.pushReplacement(
                      context,
                      MaterialPageRoute(
                        builder: (_) => OrderPage(order: order),
                      ),
                    );
                  },
            child: Text(busy ? 'PROCESANDO…' : 'CONFIRMAR PEDIDO'),
          ),
        ],
      ),
    );
  }
}

class OrderPage extends StatelessWidget {
  final Order order;
  const OrderPage({super.key, required this.order});
  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Detalle del pedido')),
        body: ListView(
          padding: const EdgeInsets.all(20),
          children: [
            Icon(
              order.status == 'pagado'
                  ? Icons.check_circle
                  : Icons.info_outline,
              size: 56,
              color: order.status == 'pagado'
                  ? MdColors.success
                  : MdColors.goldDeep,
            ),
            Text(
              order.status == 'pagado'
                  ? '¡Gracias por tu compra!'
                  : 'Estado del pedido',
              textAlign: TextAlign.center,
              style: serifStyle(size: 30),
            ),
            Text(order.reference, textAlign: TextAlign.center),
            const SizedBox(height: 18),
            ...order.items.map(
              (x) => ListTile(
                title: Text(x.productName),
                subtitle: Text('Cantidad ${x.quantity}'),
                trailing: Text(cop(x.totalCop)),
              ),
            ),
            const Divider(),
            _PriceRow('Subtotal', order.subtotalCop),
            _PriceRow('Descuento', -order.discountCop),
            _PriceRow('Envío', order.shippingCop),
            _PriceRow('Total', order.totalCop, bold: true),
            ListTile(
              title: Text('Pago: ${order.paymentMethod}'),
              subtitle: Text(order.payment?.status ?? order.status),
            ),
            FilledButton(
              onPressed: () => Navigator.popUntil(context, (r) => r.isFirst),
              child: const Text('VOLVER A LA TIENDA'),
            ),
          ],
        ),
      );
}

class AdminPage extends StatelessWidget {
  const AdminPage({super.key});
  @override
  Widget build(BuildContext context) {
    final s = StoreScope.of(context);
    if (!s.isAdmin) {
      return const Scaffold(
        body: Center(child: Text('Inicia sesión como administrador.')),
      );
    }
    return Scaffold(
      appBar: AppBar(title: const Text('Administración MD')),
      body: ListView(
        padding: const EdgeInsets.all(18),
        children: [
          const SectionTitle('Gestión local', 'Panel administrativo'),
          Text(
            'Ventas pagadas: ${s.adminStats.totalOrdersCount} · Productos: ${s.products.length} · Clientes: ${s.customerSummaries.length}',
          ),
          const SizedBox(height: 18),
          Text('Pedidos', style: serifStyle(size: 26)),
          ...s.orders.map(
            (o) => ListTile(
              title: Text('${o.reference} · ${cop(o.totalCop)}'),
              subtitle: Text('${o.customerName} · ${o.status}'),
              trailing: PopupMenuButton<String>(
                onSelected: (v) => s.updateOrderStatus(o.id, v),
                itemBuilder: (_) => const [
                  PopupMenuItem(value: 'pagado', child: Text('Pagado')),
                  PopupMenuItem(value: 'enviado', child: Text('Enviado')),
                  PopupMenuItem(value: 'entregado', child: Text('Entregado')),
                  PopupMenuItem(value: 'cancelado', child: Text('Cancelado')),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          Text('Inventario', style: serifStyle(size: 26)),
          ...s.products.take(50).map(
                (p) => ListTile(
                  title: Text(
                    p.name,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                  subtitle: Text(
                    'Existencias: ${p.stock} · ${cop(p.priceCop)}',
                  ),
                  trailing: Icon(
                    p.stock < 5
                        ? Icons.warning_amber
                        : Icons.inventory_2_outlined,
                    color: p.stock < 5 ? MdColors.error : MdColors.goldDeep,
                  ),
                ),
              ),
          const SizedBox(height: 18),
          Text('Cupones', style: serifStyle(size: 26)),
          ...s.coupons.map(
            (c) => ListTile(
              title: Text(c.code),
              subtitle: Text(c.description),
              trailing: Text(c.isActive ? 'Activo' : 'Inactivo'),
            ),
          ),
          const Text(
            'Los cambios de administración se guardan localmente en este dispositivo.',
            style: TextStyle(color: MdColors.muted),
          ),
        ],
      ),
    );
  }
}
