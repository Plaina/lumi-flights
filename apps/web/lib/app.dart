import 'package:flutter/material.dart';

import 'core/theme/app_colors.dart';
import 'core/theme/app_spacing.dart';
import 'core/theme/app_theme.dart';
import 'core/theme/app_typography.dart';
import 'core/widgets/widgets.dart';
import 'screens/configuracao_screen.dart';
import 'screens/design_system_demo_screen.dart';
import 'screens/dashboard_screen.dart';
import 'screens/historico_screen.dart';
import 'screens/oportunidade_detalhe_screen.dart';
import 'screens/oportunidades_screen.dart';
import 'services/bff_api.dart';

class LumiFlightsApp extends StatelessWidget {
  const LumiFlightsApp({super.key, this.api});

  final BffApi? api;

  @override
  Widget build(BuildContext context) {
    final client = api ?? BffApi();

    return MaterialApp(
      title: 'Lumi Flights',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light,
      darkTheme: AppTheme.dark,
      themeMode: ThemeMode.light,
      initialRoute: '/',
      onGenerateRoute: (settings) {
        final name = settings.name ?? '/';
        final uri = Uri.parse(name);

        // Deep link: /#/oportunidade/<id>
        if (uri.path.startsWith('/oportunidade/')) {
          final id = uri.pathSegments.length >= 2
              ? uri.pathSegments.sublist(1).join('/')
              : '';
          if (id.isNotEmpty) {
            return MaterialPageRoute(
              settings: settings,
              builder: (_) => OportunidadeDetalheScreen(
                oportunidadeId: Uri.decodeComponent(id),
                api: client,
              ),
            );
          }
        }

        return MaterialPageRoute(
          settings: settings,
          builder: (_) => HomeShell(api: client),
        );
      },
    );
  }
}

class HomeShell extends StatefulWidget {
  const HomeShell({super.key, required this.api});

  final BffApi api;

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  String _selectedId = 'dashboard';
  final _scaffoldKey = GlobalKey<ScaffoldState>();

  static const _items = [
    AppSidebarItem(
      id: 'dashboard',
      label: 'Dashboard',
      icon: Icons.dashboard_outlined,
      selectedIcon: Icons.dashboard,
    ),
    AppSidebarItem(
      id: 'oportunidades',
      label: 'Oportunidades',
      icon: Icons.tips_and_updates_outlined,
      selectedIcon: Icons.tips_and_updates,
    ),
    AppSidebarItem(
      id: 'historico',
      label: 'Histórico',
      icon: Icons.history_outlined,
      selectedIcon: Icons.history,
    ),
    AppSidebarItem(
      id: 'configuracao',
      label: 'Configuração',
      icon: Icons.settings_outlined,
      selectedIcon: Icons.settings,
    ),
    AppSidebarItem(
      id: 'design',
      label: 'Design System',
      icon: Icons.palette_outlined,
      selectedIcon: Icons.palette,
    ),
  ];

  String get _title {
    switch (_selectedId) {
      case 'design':
        return 'Design System';
      case 'dashboard':
        return 'Dashboard';
      case 'historico':
        return 'Histórico';
      case 'oportunidades':
        return 'Oportunidades';
      case 'configuracao':
        return 'Configuração';
      default:
        return 'Lumi Flights';
    }
  }

  Widget get _page {
    switch (_selectedId) {
      case 'design':
        return const DesignSystemDemoScreen();
      case 'dashboard':
        return DashboardScreen(api: widget.api);
      case 'historico':
        return HistoricoScreen(api: widget.api);
      case 'oportunidades':
        return OportunidadesScreen(api: widget.api);
      case 'configuracao':
        return ConfiguracaoScreen(api: widget.api);
      default:
        return DashboardScreen(api: widget.api);
    }
  }

  void _select(String id) {
    setState(() => _selectedId = id);
    _scaffoldKey.currentState?.closeDrawer();
  }

  @override
  Widget build(BuildContext context) {
    final wide = MediaQuery.sizeOf(context).width >= 900;

    return Scaffold(
      key: _scaffoldKey,
      backgroundColor: AppColors.warmIvory,
      drawer: wide
          ? null
          : Drawer(
              backgroundColor: AppColors.white,
              child: AppSidebar(
                items: _items,
                selectedId: _selectedId,
                onSelect: _select,
                footer: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const InstallAppButton(),
                    const SizedBox(height: AppSpacing.sm),
                    Text(
                      'Site ≤ R\$ 15k · alerta < R\$ 12k',
                      style: AppTypography.caption,
                    ),
                  ],
                ),
              ),
            ),
      body: Row(
        children: [
          if (wide)
            AppSidebar(
              items: _items,
              selectedId: _selectedId,
              onSelect: _select,
              footer: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  const InstallAppButton(),
                  const SizedBox(height: AppSpacing.sm),
                  Text(
                    'Site ≤ R\$ 15k · alerta < R\$ 12k',
                    style: AppTypography.caption,
                  ),
                ],
              ),
            ),
          Expanded(
            child: Column(
              children: [
                AppHeader(
                  title: _title,
                  subtitle: 'Portugal → Rio · alertas WhatsApp',
                  onMenuPressed: wide
                      ? null
                      : () => _scaffoldKey.currentState?.openDrawer(),
                  actions: const [
                    InstallAppButton(compact: true),
                    StatusBadge(
                      label: 'Limiar R\$ 12k',
                      tone: StatusBadgeTone.success,
                    ),
                    SizedBox(width: AppSpacing.sm),
                  ],
                ),
                Expanded(child: _page),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
