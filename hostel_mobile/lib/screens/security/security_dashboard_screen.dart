import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import '../../core/auth_provider.dart';
import '../../core/api_service.dart';

class SecurityDashboardScreen extends StatefulWidget {
  const SecurityDashboardScreen({super.key});

  @override
  State<SecurityDashboardScreen> createState() => _SecurityDashboardScreenState();
}

class _SecurityDashboardScreenState extends State<SecurityDashboardScreen> {
  final MobileScannerController controller = MobileScannerController();
  final TextEditingController _codeController = TextEditingController();
  bool _isProcessing = false;

  Future<void> _verifyPass(String code) async {
    if (_isProcessing) return;
    setState(() => _isProcessing = true);

    try {
      final leaveId = int.tryParse(code);
      if (leaveId != null) {
        final res = await ApiService.scanPass(leaveId);
        if (!mounted) return;
        
        if (res['success'] == true) {
          final leave = res['leave'];
          _showPassDetails(leave);
          _codeController.clear();
        } else {
           _showError(res['message'] ?? 'Invalid Pass');
        }
      } else {
        if (mounted) ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Invalid Code Format')));
      }
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: $e')));
    } finally {
      if (mounted) {
        setState(() => _isProcessing = false);
      }
    }
  }

  void _showError(String message) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('❌ Scan Failed'),
        content: Text(message),
        actions: [TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('OK'))],
      ),
    );
  }

  void _showPassDetails(Map<String, dynamic> leave) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      builder: (ctx) {
        final bool isOut = leave['actual_out_time'] != null;
        final bool isIn = leave['actual_in_time'] != null;
        final bool isCompleted = isOut && isIn;

        return Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Gate Pass Details', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
                  IconButton(onPressed: () => Navigator.pop(ctx), icon: const Icon(Icons.close)),
                ],
              ),
              const Divider(),
              _detailRow('Student', leave['student_name'] ?? 'Unknown'),
              _detailRow('Type', (leave['type'] ?? 'Unknown').toUpperCase()),
              _detailRow('Reason', leave['reason'] ?? '--'),
              _detailRow('Valid From', '${leave['start_date']} ${leave['start_time']}'),
              _detailRow('Valid To', '${leave['end_date']} ${leave['end_time']}'),
              const SizedBox(height: 16),
              if (leave['actual_out_time'] != null)
                Text('⚠️ Out: ${leave['actual_out_time']}', style: const TextStyle(color: Colors.orange, fontWeight: FontWeight.bold)),
              if (leave['actual_in_time'] != null)
                Text('✅ In: ${leave['actual_in_time']}', style: const TextStyle(color: Colors.green, fontWeight: FontWeight.bold)),
              
              const SizedBox(height: 24),
              if (!isCompleted)
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: isOut ? Colors.green : Colors.orange,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 16),
                    ),
                    onPressed: () {
                      Navigator.pop(ctx);
                      _logAction(leave['id'], isOut ? 'entry' : 'exit');
                    },
                    child: Text(isOut ? 'LOG CHECK-IN (ARRIVAL)' : 'LOG CHECK-OUT (DEPARTURE)'),
                  ),
                )
              else
                 Container(
                   width: double.infinity,
                   padding: const EdgeInsets.all(12),
                   decoration: BoxDecoration(color: Colors.grey.shade200, borderRadius: BorderRadius.circular(8)),
                   child: const Text('Pass Completed', textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.bold)),
                 ),
            ],
          ),
        );
      },
    );
  }

  Widget _detailRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(width: 100, child: Text(label, style: const TextStyle(color: Colors.grey, fontWeight: FontWeight.bold))),
          Expanded(child: Text(value, style: const TextStyle(fontWeight: FontWeight.w500))),
        ],
      ),
    );
  }

  Future<void> _logAction(int id, String action) async {
    setState(() => _isProcessing = true);
    try {
      final res = await ApiService.logSecurityAction(id, action);
       if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(
          content: Text(res['message'] ?? 'Action Logged'),
          backgroundColor: res['success'] ? Colors.green : Colors.red,
        ));
      }
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: $e')));
    } finally {
      if (mounted) setState(() => _isProcessing = false);
    }
  }

  Future<void> _handleScan(BarcodeCapture capture) async {
    final List<Barcode> barcodes = capture.barcodes;
    if (barcodes.isEmpty) return;
    final String? code = barcodes.first.rawValue;
    if (code != null) _verifyPass(code);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Security Scanner'),
        actions: [
          IconButton(onPressed: () => Provider.of<AuthProvider>(context, listen: false).logout(), icon: const Icon(Icons.logout)),
        ],
      ),
      body: Column(
        children: [
          Expanded(
            flex: 3,
            child: MobileScanner(
              controller: controller,
              onDetect: _handleScan,
            ),
          ),
          Expanded(
            flex: 3,
            child: Container(
              padding: const EdgeInsets.all(24),
              child: SingleChildScrollView(
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const Text(
                      'Scan QR Code OR Enter Manually',
                      style: TextStyle(fontSize: 16, color: Colors.grey, fontWeight: FontWeight.bold),
                    ),
                    const SizedBox(height: 16),
                    TextField(
                      controller: _codeController,
                      keyboardType: TextInputType.number,
                      decoration: const InputDecoration(
                        labelText: 'Enter Pass Code',
                        border: OutlineInputBorder(),
                        prefixIcon: Icon(Icons.keyboard),
                      ),
                    ),
                    const SizedBox(height: 16),
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton.icon(
                        onPressed: _isProcessing ? null : () => _verifyPass(_codeController.text),
                        icon: _isProcessing 
                          ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white)) 
                          : const Icon(Icons.check_circle),
                        label: const Text('VERIFY PASS'),
                        style: ElevatedButton.styleFrom(
                          padding: const EdgeInsets.symmetric(vertical: 16),
                          backgroundColor: const Color(0xFF800000),
                          foregroundColor: Colors.white,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
