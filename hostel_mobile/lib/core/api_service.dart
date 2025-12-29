import 'dart:convert';
import 'dart:io';
import 'package:http/http.dart' as http;

class ApiService {
  // Use your computer's local IP for physical devices
  // For emulator, use 10.0.2.2 instead
  static final String baseUrl = 'http://192.168.0.155:3000/api';

  static Future<dynamic> call(String endpoint, {String method = 'GET', Map<String, dynamic>? body}) async {
    final Uri url = Uri.parse('$baseUrl$endpoint');
    final Map<String, String> headers = {
      'Content-Type': 'application/json',
    };

    try {
      print('📡 API Request: $method $url');
      http.Response response;

      if (method == 'POST') {
        response = await http.post(url, headers: headers, body: jsonEncode(body));
      } else if (method == 'PUT') {
        response = await http.put(url, headers: headers, body: jsonEncode(body));
      } else if (method == 'DELETE') {
        response = await http.delete(url, headers: headers);
      } else {
        response = await http.get(url, headers: headers);
      }

      print('Received status: ${response.statusCode}');
      
      if (response.statusCode >= 200 && response.statusCode < 300) {
        return jsonDecode(response.body);
      } else {
        return {
          'success': false, 
          'message': 'HTTP Error ${response.statusCode}: ${response.body}'
        };
      }
    } catch (e) {
      print('❌ API Error [$endpoint]: $e');
      return {'success': false, 'message': 'Network Error: $e'};
    }
  }

  // Auth
  static Future<dynamic> login(String username, String password) async {
    return await call('/login', method: 'POST', body: {'username': username, 'password': password});
  }

  // Leaves
  static Future<dynamic> getLeaves(String role, {Map<String, dynamic>? params}) async {
    String query = 'role=$role';
    if (params != null) {
      params.forEach((key, value) {
        query += '&$key=$value';
      });
    }
    return await call('/leaves?$query');
  }

  static Future<dynamic> applyLeave(Map<String, dynamic> leaveData) async {
    return await call('/leaves', method: 'POST', body: leaveData);
  }

  static Future<dynamic> updateLeaveStatus(int id, String action, String role) async {
    return await call('/leaves/$id', method: 'PUT', body: {'action': action, 'role': role});
  }

  // Security
  static Future<dynamic> scanPass(int leaveId) async {
    return await call('/security/scan', method: 'POST', body: {'leave_id': leaveId});
  }

  static Future<dynamic> logSecurityAction(int leaveId, String action) async {
    return await call('/security/log', method: 'POST', body: {'leave_id': leaveId, 'action': action});
  }
}
