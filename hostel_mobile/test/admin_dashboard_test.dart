import 'dart:convert';
import 'dart:io';
import 'dart:async'; // Added for StreamSubscription
import 'dart:typed_data'; // Added for Uint8List

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:google_fonts/google_fonts.dart'; // Added
import 'package:hostel_mobile/core/auth_provider.dart';
import 'package:hostel_mobile/screens/admin/admin_dashboard_screen.dart';
import 'package:provider/provider.dart';

// Mock HTTP Responses
class MockHttpOverrides extends HttpOverrides {
  @override
  HttpClient createHttpClient(SecurityContext? context) {
    return MockHttpClient();
  }
}

class MockHttpClient extends Fake implements HttpClient {
  @override
  Future<HttpClientRequest> getUrl(Uri url) async {
    return MockHttpClientRequest(url);
  }
}

class MockHttpClientRequest extends Fake implements HttpClientRequest {
  final Uri url;
  MockHttpClientRequest(this.url);

  @override
  Future<HttpClientResponse> close() async {
    return MockHttpClientResponse(url);
  }

  @override // Satisfy the interface
  HttpHeaders get headers => MockHttpHeaders();
}

class MockHttpHeaders extends Fake implements HttpHeaders {
  @override
  void set(String name, Object value, {bool preserveHeaderCase = false}) {}
}

class MockHttpClientResponse extends Fake implements HttpClientResponse {
  final Uri url;
  MockHttpClientResponse(this.url);

  @override
  int get statusCode => 200;

  @override
  Stream<S> transform<S>(StreamTransformer<List<int>, S> streamTransformer) {
    // This is complex to mock with Fake. 
    // Instead of implementing transform, we can rely on the fact that http package 
    // usually uses listen() directly on the response stream if not transforming.
    // Or we can return a dummy stream.
    // However, simplest way to mock http response for json decoding is to implement proper stream.
    // But since this is just a smoke test, let's skip complex stream mocking if possible.
    // If http.get uses transform(utf8.decoder), we need this.
    
    // Hack: Create a real stream and transform it
    final stream = Stream.value(utf8.encode(jsonEncode([
      {
        'id': 1,
        'student_id': '123',
        'student_name': 'Test Student',
        'status': 'Approved',
        'hostel_block': 'A',
        'start_date': '2023-01-01',
        'end_date': '2023-01-02',
        'reason': 'Test Reason',
        'type': 'Home'
      }
    ])));
    return stream.transform(streamTransformer);
  }

  @override
  StreamSubscription<List<int>> listen(void Function(List<int> event)? onData, {Function? onError, void Function()? onDone, bool? cancelOnError}) {
    return Stream.value(utf8.encode(jsonEncode([
      {
        'id': 1,
        'student_id': '123',
        'student_name': 'Test Student',
        'status': 'Approved',
        'hostel_block': 'A',
        'start_date': '2023-01-01',
        'end_date': '2023-01-02',
        'reason': 'Test Reason',
        'type': 'Home'
      }
    ]))).listen(onData, onError: onError, onDone: onDone, cancelOnError: cancelOnError);
  }
}

void main() {
  setUpAll(() {
    // Disable font fetching to prevent network errors in tests
    GoogleFonts.config.allowRuntimeFetching = false;
  });

  testWidgets('Admin Dashboard Renders', (WidgetTester tester) async {
    HttpOverrides.global = MockHttpOverrides();

    await tester.pumpWidget(
      MultiProvider(
        providers: [
          ChangeNotifierProvider(create: (_) => AuthProvider()),
        ],
        child: const MaterialApp(
          home: AdminDashboardScreen(),
        ),
      ),
    );

    // Should find AppBar
    expect(find.text('Admin Dashboard'), findsOneWidget);
    
    // Should find Loading Indicator initially
    expect(find.byType(CircularProgressIndicator), findsOneWidget);
    
    // Clean up
    HttpOverrides.global = null;
  });
}
