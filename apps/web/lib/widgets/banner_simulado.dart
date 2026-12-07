import 'package:flutter/material.dart';

class BannerSimulado extends StatelessWidget {
  const BannerSimulado({super.key});

  @override
  Widget build(BuildContext context) {
    return Material(
      color: const Color(0xFFFFF8E1),
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
        decoration: const BoxDecoration(
          border: Border(bottom: BorderSide(color: Color(0xFFFFE082))),
        ),
        child: const Text(
          'Dados simulados · Os preços e voos são fictícios. Nenhuma tarifa real está a ser consultada.',
          textAlign: TextAlign.center,
          style: TextStyle(color: Color(0xFF5D4037), fontSize: 13),
        ),
      ),
    );
  }
}
