import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/auth_provider.dart';
import '../../core/api_service.dart';

class WardenDashboardScreen extends StatefulWidget {
  const WardenDashboardScreen({super.key});

  @override
  State<WardenDashboardScreen> createState() => _WardenDashboardScreenState();
}

class _WardenDashboardScreenState extends State<WardenDashboardScreen> {
  List<dynamic> _requests = [];
  bool _isLoading = false;

  @override
  void initState() {
    super.initState();
    _fetchRequests();
  }

  Future<void> _fetchRequests() async {
    setState(() => _isLoading = true);
    final user = Provider.of<AuthProvider>(context, listen: false).user;
    try {
      final res = await ApiService.getLeaves('warden', params: {'hostel_block': user?['hostel_block'] ?? 'A'});
      if (res is List) {
        setState(() => _requests = res);
      }
    } catch (e) {
      debugPrint(e.toString());
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  Future<void> _handleAction(int id, String action) async {
    // action: 'approve' or 'reject'
    try {
      final res = await ApiService.updateLeaveStatus(id, action, 'warden');
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(res['message'] ?? 'Action Success')));
        _fetchRequests();
      }
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: \$e')));
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Warden Dashboard'),
        actions: [
          IconButton(onPressed: _fetchRequests, icon: const Icon(Icons.refresh)),
          IconButton(onPressed: () => Provider.of<AuthProvider>(context, listen: false).logout(), icon: const Icon(Icons.logout)),
        ],
      ),
      body: _isLoading 
        ? const Center(child: CircularProgressIndicator())
        : ListView.builder(
            itemCount: _requests.length,
            padding: const EdgeInsets.all(16),
            itemBuilder: (context, index) {
              final item = _requests[index];
              final isPending = item['status'] == 'Pending' && item['warden_status'] != 'Approved';

              return Card(
                child: Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(item['student_name'] ?? 'Unknown', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
                      Text('${item['type'].toUpperCase()} • ${item['start_date']} -> ${item['end_date']}'),
                      const SizedBox(height: 8),
                      Text('Reason: ${item['reason']}'),
                      const SizedBox(height: 16),
                      if (isPending)
                        Row(
                          children: [
                            Expanded(child: ElevatedButton(
                              style: ElevatedButton.styleFrom(backgroundColor: Colors.red, foregroundColor: Colors.white),
                              onPressed: () => _handleAction(item['id'], 'reject'),
                              child: const Text('Reject'),
                            )),
                            const SizedBox(width: 16),
                            Expanded(child: ElevatedButton(
                              style: ElevatedButton.styleFrom(backgroundColor: Colors.green, foregroundColor: Colors.white),
                              onPressed: () => _handleAction(item['id'], 'approve'),
                              child: const Text('Approve'),
                            )),
                          ],
                        )
                      else
                        Text('Status: ${item['status']}', style: const TextStyle(fontWeight: FontWeight.bold)),
                    ],
                  ),
                ),
              );
            },
          ),
    );
  }
}

class RectorDashboardScreen extends StatefulWidget {
  const RectorDashboardScreen({super.key});

  @override
  State<RectorDashboardScreen> createState() => _RectorDashboardScreenState();
}

class _RectorDashboardScreenState extends State<RectorDashboardScreen> {
  List<dynamic> _requests = [];
  bool _isLoading = false;

  @override
  void initState() {
    super.initState();
    _fetchRequests();
  }

  Future<void> _fetchRequests() async {
    setState(() => _isLoading = true);
    try {
      final res = await ApiService.getLeaves('rector');
      if (res is List) {
        setState(() => _requests = res);
      }
    } catch (e) {
      debugPrint(e.toString());
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  Future<void> _handleAction(int id, String action) async {
    try {
      final res = await ApiService.updateLeaveStatus(id, action, 'rector');
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(res['message'] ?? 'Action Success')));
        _fetchRequests();
      }
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: \$e')));
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Rector Dashboard'),
        actions: [
          IconButton(onPressed: _fetchRequests, icon: const Icon(Icons.refresh)),
          IconButton(onPressed: () => Provider.of<AuthProvider>(context, listen: false).logout(), icon: const Icon(Icons.logout)),
        ],
      ),
      body: _isLoading 
        ? const Center(child: CircularProgressIndicator())
        : ListView.builder(
            itemCount: _requests.length,
            padding: const EdgeInsets.all(16),
            itemBuilder: (context, index) {
              final item = _requests[index];
              // Rector sees leaves approved by Warden (so status might be Pending but warden_status=Approved)
              // Logic depends on API return. Assuming API returns relevant items.
              
              return Card(
                child: Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(item['student_name'] ?? 'Unknown', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
                      Text('${item['type'].toUpperCase()} • ${item['start_date']} -> ${item['end_date']}'),
                      const SizedBox(height: 8),
                      Text('Reason: ${item['reason']}'),
                      const SizedBox(height: 16),
                      if (item['status'] == 'Pending' || item['status'] == 'Pending Rector')
                        Row(
                          children: [
                            Expanded(child: ElevatedButton(
                              style: ElevatedButton.styleFrom(backgroundColor: Colors.red, foregroundColor: Colors.white),
                              onPressed: () => _handleAction(item['id'], 'reject'),
                              child: const Text('Reject'),
                            )),
                            const SizedBox(width: 16),
                            Expanded(child: ElevatedButton(
                              style: ElevatedButton.styleFrom(backgroundColor: Colors.green, foregroundColor: Colors.white),
                              onPressed: () => _handleAction(item['id'], 'approve'),
                              child: const Text('Approve'),
                            )),
                          ],
                        )
                      else
                        Text('Status: ${item['status']}', style: const TextStyle(fontWeight: FontWeight.bold)),
                    ],
                  ),
                ),
              );
            },
          ),
    );
  }
}
