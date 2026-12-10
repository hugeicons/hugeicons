import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hugeicons/hugeicons.dart';

/// Children of a source `<g opacity>` carry a shared `group` id and are drawn
/// inside one `<g opacity>`, so overlapping children do not darken each other.
const List<List<dynamic>> _grouped = [
  ['path', {'key': '0', 'group': '0', 'opacity': '0.4', 'd': 'M2 2H14V14H2Z', 'fill': 'currentColor'}],
  ['path', {'key': '1', 'group': '0', 'opacity': '0.4', 'd': 'M8 8H20V20H8Z', 'fill': 'currentColor'}],
  ['path', {'key': '2', 'd': 'M10 22H14', 'stroke': 'currentColor', 'strokeWidth': '1.5'}],
  ['path', {'key': '3', 'opacity': '0.4', 'd': 'M20 2H22V4H20Z', 'fill': 'currentColor'}],
];

void main() {
  String svgOf(WidgetTester tester) {
    final svg = tester.widget<SvgPicture>(find.byType(SvgPicture));
    return (svg.bytesLoader as SvgStringLoader).provideSvg(null);
  }

  Future<String> render(WidgetTester tester, HugeIcon icon) async {
    await tester.pumpWidget(Center(child: icon));
    return svgOf(tester);
  }

  testWidgets('wraps one group in a single <g opacity>', (tester) async {
    final src = await render(tester, const HugeIcon(icon: _grouped));
    expect('<g opacity="0.4">'.allMatches(src).length, 1);
    final group = RegExp(r'<g opacity="0.4">(.*?)</g>').firstMatch(src)!.group(1)!;
    expect('<path'.allMatches(group).length, 2);
    expect(group, isNot(contains('opacity=')), reason: 'children must not fade again inside the group');
    expect(src, isNot(contains('group=')));
  });

  testWidgets('leaves ungrouped elements as before', (tester) async {
    final src = await render(tester, const HugeIcon(icon: _grouped));
    final after = src.substring(src.indexOf('</g>'));
    expect(after, contains('d="M10 22H14"'));
    expect(after, contains('opacity="0.4"'), reason: 'a lone faded element keeps its own opacity');
  });

  testWidgets('grouped children still take secondaryColor', (tester) async {
    final src = await render(
        tester, const HugeIcon(icon: _grouped, color: Color(0xFF0000FF), secondaryColor: Color(0xFFFF0000)));
    final group = RegExp(r'<g opacity="0.4">(.*?)</g>').firstMatch(src)!.group(1)!;
    expect(group, contains('fill="#ff0000"'));
    expect(group, isNot(contains('#0000ff')));
    expect(src, contains('stroke="#0000ff"'));
  });

  testWidgets('disableSecondaryOpacity drops the group opacity too', (tester) async {
    final src = await render(tester, const HugeIcon(icon: _grouped, disableSecondaryOpacity: true));
    expect(src, isNot(contains('opacity=')));
    expect(src, contains('<g>'));
  });

  testWidgets('back-to-back groups are closed and reopened', (tester) async {
    const twoGroups = <List<dynamic>>[
      ['path', {'key': '0', 'group': '0', 'opacity': '0.4', 'd': 'M1 1H2V2Z', 'fill': 'currentColor'}],
      ['path', {'key': '1', 'group': '0', 'opacity': '0.4', 'd': 'M1 1H3V3Z', 'fill': 'currentColor'}],
      ['path', {'key': '2', 'group': '1', 'opacity': '0.6', 'd': 'M5 5H6V6Z', 'fill': 'currentColor'}],
      ['path', {'key': '3', 'group': '1', 'opacity': '0.6', 'd': 'M5 5H7V7Z', 'fill': 'currentColor'}],
    ];
    final src = await render(tester, const HugeIcon(icon: twoGroups));
    expect(src, matches(RegExp(r'<g opacity="0.4">(<path[^>]*/>){2}</g><g opacity="0.6">(<path[^>]*/>){2}</g></svg>$')));
  });
}
