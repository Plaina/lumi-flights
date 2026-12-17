import 'dart:async';

import 'package:flutter/material.dart';

import '../../services/pwa_install.dart';
import '../theme/app_colors.dart';
import '../theme/app_radius.dart';
import '../theme/app_spacing.dart';
import '../theme/app_typography.dart';

/// Atalho para instalar / adicionar o Lumi ao ecrã inicial (PWA).
class InstallAppButton extends StatefulWidget {
  const InstallAppButton({
    super.key,
    this.compact = false,
  });

  /// Ícone só (header). Se false, botão com texto (sidebar).
  final bool compact;

  @override
  State<InstallAppButton> createState() => _InstallAppButtonState();
}

class _InstallAppButtonState extends State<InstallAppButton> {
  StreamSubscription<void>? _sub;
  var _availability = PwaInstall.availability;

  @override
  void initState() {
    super.initState();
    _sub = PwaInstall.onChanged.listen((_) {
      if (mounted) setState(() => _availability = PwaInstall.availability);
    });
  }

  @override
  void dispose() {
    _sub?.cancel();
    super.dispose();
  }

  Future<void> _onTap() async {
    switch (_availability) {
      case PwaInstallAvailability.installed:
        if (!mounted) return;
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('O Lumi já está instalado neste dispositivo.')),
        );
        return;
      case PwaInstallAvailability.promptable:
        final ok = await PwaInstall.promptNativeInstall();
        if (!mounted) return;
        setState(() => _availability = PwaInstall.availability);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              ok
                  ? 'Atalho criado — abre como app a partir do ecrã inicial.'
                  : 'Instalação cancelada.',
            ),
          ),
        );
        return;
      case PwaInstallAvailability.iosManual:
        await _mostrarInstrucoesIos();
        return;
      case PwaInstallAvailability.manual:
        await _mostrarInstrucoesManual();
        return;
    }
  }

  Future<void> _mostrarInstrucoesIos() {
    return showDialog<void>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Adicionar ao iPhone / iPad'),
        content: const Text(
          '1. Toque em Partilhar (□↑) na barra do Safari\n'
          '2. Escolha “Adicionar ao Ecrã Inicial”\n'
          '3. Confirme — o ícone Lumi abre o site como app',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Entendi'),
          ),
        ],
      ),
    );
  }

  Future<void> _mostrarInstrucoesManual() {
    return showDialog<void>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Criar atalho do Lumi'),
        content: const Text(
          'No telemóvel (Chrome/Android):\n'
          'Menu ⋮ → “Instalar aplicação” ou “Adicionar ao ecrã inicial”.\n\n'
          'No computador (Chrome/Edge):\n'
          'Ícone ⊕ / instalar na barra de endereço, ou Menu → “Instalar Lumi Flights”.\n\n'
          'Depois o atalho abre o site em janela própria, como um app.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Entendi'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (_availability == PwaInstallAvailability.installed) {
      if (widget.compact) {
        return IconButton(
          tooltip: 'App instalada',
          onPressed: _onTap,
          icon: const Icon(Icons.verified_outlined, color: AppColors.success),
        );
      }
      return const SizedBox.shrink();
    }

    if (widget.compact) {
      return IconButton(
        tooltip: 'Instalar atalho (app)',
        onPressed: _onTap,
        icon: const Icon(
          Icons.install_mobile_rounded,
          color: AppColors.burgundy,
        ),
      );
    }

    return Material(
      color: AppColors.warmIvory,
      borderRadius: AppRadius.borderMd,
      child: InkWell(
        onTap: _onTap,
        borderRadius: AppRadius.borderMd,
        child: Padding(
          padding: const EdgeInsets.symmetric(
            horizontal: AppSpacing.sm,
            vertical: AppSpacing.sm,
          ),
          child: Row(
            children: [
              const Icon(
                Icons.add_to_home_screen_rounded,
                size: 20,
                color: AppColors.burgundy,
              ),
              const SizedBox(width: AppSpacing.sm),
              Expanded(
                child: Text(
                  'Instalar atalho',
                  style: AppTypography.bodyStrong.copyWith(
                    color: AppColors.burgundy,
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
