import 'package:flutter_test/flutter_test.dart';
import 'package:lumi_flights_web/app.dart';

void main() {
  testWidgets('mostra shell Lumi Flights com Design System', (tester) async {
    await tester.pumpWidget(const LumiFlightsApp());
    await tester.pump();

    expect(find.text('Lumi Flights'), findsWidgets);
    expect(find.textContaining('Design System'), findsWidgets);
  });
}
