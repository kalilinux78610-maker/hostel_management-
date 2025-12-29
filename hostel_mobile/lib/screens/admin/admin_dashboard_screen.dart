import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/auth_provider.dart';
import '../../core/api_service.dart';

class AdminDashboardScreen extends StatefulWidget {
  const AdminDashboardScreen({super.key});

  @override
  State<AdminDashboardScreen> createState() => _AdminDashboardScreenState();
}

class _AdminDashboardScreenState extends State<AdminDashboardScreen> {
  List<dynamic> _requests = [];
  bool _isLoading = false;

  @override
  void initState() {
    super.initState();
    _fetchAllData();
  }

  Future<void> _fetchAllData() async {
    setState(() => _isLoading = true);
    try {
      // Role 'admin' falls through in backend to return all records
      final res = await ApiService.getLeaves('admin');
      if (res is List) {
        setState(() => _requests = res);
      }
    } catch (e) {
      debugPrint(e.toString());
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Admin Dashboard'),
        actions: [
          IconButton(
            onPressed: _fetchAllData, 
            icon: const Icon(Icons.refresh)
          ),
          IconButton(
            onPressed: () {
              Provider.of<AuthProvider>(context, listen: false).logout();
              Navigator.of(context).pushReplacementNamed('/login');
            }, 
            icon: const Icon(Icons.logout)
          ),
        ],
      ),
      body: _isLoading 
        ? const Center(child: CircularProgressIndicator())
        : ListView.builder(
            itemCount: _requests.length,
            padding: const EdgeInsets.all(16),
            itemBuilder: (context, index) {
              final item = _requests[index];
              return Card(
                elevation: 3,
                margin: const EdgeInsets.only(bottom: 16),
                child: Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            item['student_name'] ?? 'Unknown', 
                            style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 18)
                          ),
                          _buildStatusBadge(item['status']),
                        ],
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'ID: ${item['student_id']} • Block ${item['hostel_block'] ?? '--'}', 
                        style: const TextStyle(color: Colors.grey),
                      ),
                      const Divider(),
                      Row(
                        children: [
                          const Icon(Icons.calendar_today, size: 16, color: Colors.blue),
                          const SizedBox(width: 8),
                          Text('${item['start_date']} -> ${item['end_date']}'),
                        ],
                      ),
                      const SizedBox(height: 8),
                      Text('Reason: ${item['reason']}'),
                      const SizedBox(height: 8),
                      Text(
                        'Type: ${(item['type'] ?? 'Unknown').toString().toUpperCase()}',
                        style: const TextStyle(fontWeight: FontWeight.bold),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
    );
  }

  Widget _buildStatusBadge(String? status) {
    String displayStatus = status ?? 'Unknown';
    Color color = Colors.orange;
    if (displayStatus == 'Approved') color = Colors.green;
    if (displayStatus == 'Rejected') color = Colors.red;
    
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: color),
      ),
      child: Text(
        displayStatus, 
        style: TextStyle(color: color, fontWeight: FontWeight.bold, fontSize: 12)
      ),
    );
  }
}
