import 'package:flutter/material.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:provider/provider.dart';
import 'package:google_fonts/google_fonts.dart';
import 'core/auth_provider.dart';
import 'screens/common/login_screen.dart';
import 'screens/common/splash_screen.dart';
import 'screens/student/student_dashboard_screen.dart';
import 'screens/staff/staff_dashboards.dart';
import 'screens/security/security_dashboard_screen.dart';
import 'screens/admin/admin_dashboard_screen.dart';

import 'core/notification_service.dart'; // Add import

import 'dart:io';
import 'package:flutter/foundation.dart'; // import kIsWeb

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp();

  // Initialize Notifications
  if (!kIsWeb && (Platform.isAndroid || Platform.isIOS)) {
    await NotificationService.setupNotifications();
  }

  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AuthProvider()),
      ],
      child: MaterialApp(
        title: 'Hostel Management',
        theme: ThemeData(
          primaryColor: const Color(0xFF800000), // Maroon
          colorScheme: ColorScheme.fromSeed(
            seedColor: const Color(0xFF800000),
            primary: const Color(0xFF800000),
            secondary: const Color(0xFFFFD700), // Gold
          ),
          appBarTheme: const AppBarTheme(
            backgroundColor: Color(0xFF800000),
            foregroundColor: Colors.white,
          ),
          textTheme: GoogleFonts.interTextTheme(),
          useMaterial3: true,
        ),
        initialRoute: '/',
        routes: {
          '/': (context) => const SplashScreen(),
          '/login': (context) => const LoginScreen(),
          '/home': (context) => const HomeWrapper(),
        },
      ),
    );
  }
}

class HomeWrapper extends StatelessWidget {
  const HomeWrapper({super.key});

  @override
  Widget build(BuildContext context) {
    final auth = Provider.of<AuthProvider>(context);
    final user = auth.user;

    if (!auth.isAuthenticated || user == null) {
      return const LoginScreen();
    }

    final role = user['role'];

    switch (role) {
      case 'student':
        return const StudentDashboardScreen();
      case 'warden':
        return const WardenDashboardScreen();
      case 'rector':
        return const RectorDashboardScreen();
      case 'security':
        return const SecurityDashboardScreen();
      case 'admin':
        return const AdminDashboardScreen();
      default:
        return Scaffold(
          body: Center(
            child: Text('Unknown role: \$role'),
          ),
        ); 
    }
  }
}
