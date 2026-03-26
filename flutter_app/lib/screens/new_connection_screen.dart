import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../models/ssh_connection.dart';
import '../../stores/connection_store.dart';
import '../services/ssh_service.dart';
import '../theme/app_theme.dart';

class NewConnectionScreen extends StatefulWidget {
  const NewConnectionScreen({super.key});

  @override
  State<NewConnectionScreen> createState() => _NewConnectionScreenState();
}

class _NewConnectionScreenState extends State<NewConnectionScreen> {
  final _nameController = TextEditingController();
  final _hostController = TextEditingController();
  final _portController = TextEditingController(text: '22');
  final _usernameController = TextEditingController();
  final _passwordController = TextEditingController();

  int _authTypeIndex = 0; // 0: 密碼, 1: 私鑰, 2: 密碼+私鑰
  bool _saveEnabled = true;

  @override
  void dispose() {
    _nameController.dispose();
    _hostController.dispose();
    _portController.dispose();
    _usernameController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0F0B21),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Colors.white),
          onPressed: () => Navigator.pop(context),
        ),
        title: Text(
          'New Connection',
          style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: AppTheme.s(18)),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Header Card
            _buildHeaderCard(),
            const SizedBox(height: 24),

            // Server Identity Section
            _buildSectionHeader(Icons.dns_outlined, 'SERVER IDENTITY'),
            const SizedBox(height: 12),
            _buildInputCard([
              _buildTextField('顯示名稱/備註', 'e.g., Production Server', controller: _nameController),
              const Divider(color: Colors.white12, height: 32),
              Row(
                children: [
                  Expanded(flex: 3, child: _buildTextField('主機位址', '192.168.1.1', controller: _hostController)),
                  const SizedBox(width: 16),
                  Expanded(flex: 1, child: _buildTextField('埠號', '22', controller: _portController)),
                ],
              ),
            ]),
            const SizedBox(height: 24),

            // Authentication Section
            _buildSectionHeader(Icons.security_outlined, 'AUTHENTICATION'),
            const SizedBox(height: 12),
            _buildInputCard([
              _buildAuthToggle(),
              const SizedBox(height: 20),
              _buildTextField('使用者名稱', 'e.g., root', controller: _usernameController),
              const SizedBox(height: 16),
              _buildTextField('密碼', '••••••••', isPassword: true, controller: _passwordController),
            ]),
            const SizedBox(height: 24),

            // Save Info Toggle
            _buildSaveInfoToggle(),
            const SizedBox(height: 32),

            // Connect Button
            _buildConnectButton(),
            const SizedBox(height: 40),
          ],
        ),
      ),
    );
  }

  Widget _buildHeaderCard() {
    return Container(
      width: double.infinity,
      height: 120,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(16),
        image: const DecorationImage(
          image: NetworkImage('https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1000&auto=format&fit=crop'), // Placeholder for the matrix background
          fit: BoxFit.cover,
          opacity: 0.3,
        ),
        gradient: const LinearGradient(
          colors: [Color(0xFF1E1B4B), Color(0xFF312E81)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
      ),
      child: Stack(
        children: [
          Positioned(
            left: 20,
            bottom: 20,
            child: Text(
              'SSH TERMINAL V4.0'.toUpperCase(),
              style: TextStyle(
                color: Color(0xFF81FFAD),
                fontSize: AppTheme.s(14),
                fontWeight: FontWeight.bold,
                letterSpacing: 1.2,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSectionHeader(IconData icon, String title) {
    return Row(
      children: [
        Icon(icon, color: const Color(0xFF818CF8), size: 18),
        const SizedBox(width: 8),
        Text(
          title,
          style: TextStyle(
            color: Colors.white54,
            fontSize: AppTheme.s(12),
            fontWeight: FontWeight.bold,
            letterSpacing: 1.1,
          ),
        ),
      ],
    );
  }

  Widget _buildInputCard(List<Widget> children) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: const Color(0xFF1E1B4B).withOpacity(0.5),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.white.withOpacity(0.05)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: children,
      ),
    );
  }

  Widget _buildTextField(String label, String hint, {bool isPassword = false, TextEditingController? controller}) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: TextStyle(color: Colors.white38, fontSize: AppTheme.s(12)),
        ),
        const SizedBox(height: 8),
        TextField(
          controller: controller,
          obscureText: isPassword,
          style: TextStyle(color: Colors.white, fontSize: AppTheme.s(14)),
          decoration: InputDecoration(
            hintText: hint,
            hintStyle: const TextStyle(color: Colors.white12),
            isDense: true,
            contentPadding: const EdgeInsets.symmetric(vertical: 8),
            border: InputBorder.none,
            suffixIcon: isPassword ? const Icon(Icons.visibility_outlined, color: Colors.white38, size: 20) : null,
          ),
        ),
      ],
    );
  }

  Widget _buildAuthToggle() {
    return Container(
      height: 40,
      decoration: BoxDecoration(
        color: const Color(0xFF0F0B21),
        borderRadius: BorderRadius.circular(10),
      ),
      child: Row(
        children: [
          _buildAuthTab(0, '密碼'),
          _buildAuthTab(1, '私鑰'),
          _buildAuthTab(2, '密碼+私鑰'),
        ],
      ),
    );
  }

  Widget _buildAuthTab(int index, String label) {
    final isSelected = _authTypeIndex == index;
    return Expanded(
      child: GestureDetector(
        onTap: () => setState(() => _authTypeIndex = index),
        child: Container(
          decoration: BoxDecoration(
            color: isSelected ? const Color(0xFF818CF8) : Colors.transparent,
            borderRadius: BorderRadius.circular(10),
          ),
          child: Center(
            child: Text(
              label,
              style: TextStyle(
                color: isSelected ? Colors.white : Colors.white38,
                fontSize: AppTheme.s(12),
                fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildSaveInfoToggle() {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                '儲存此連線資訊',
                style: TextStyle(color: Colors.white70, fontSize: AppTheme.s(14), fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 4),
              Text(
                '加密儲存於本機以供日後快速存取',
                style: TextStyle(color: Colors.white24, fontSize: AppTheme.s(11)),
              ),
            ],
          ),
          Switch(
            value: _saveEnabled,
            onChanged: (val) => setState(() => _saveEnabled = val),
            activeColor: const Color(0xFF818CF8),
            activeTrackColor: const Color(0xFF312E81),
          ),
        ],
      ),
    );
  }

  Widget _buildConnectButton() {
    return Container(
      width: double.infinity,
      height: 56,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF818CF8).withOpacity(0.3),
            blurRadius: 20,
            offset: const Offset(0, 10),
          ),
        ],
        gradient: const LinearGradient(
          colors: [Color(0xFF818CF8), Color(0xFF6366F1)],
        ),
      ),
      child: ElevatedButton(
        onPressed: () async {
          final conn = SshConnection(
            id: DateTime.now().millisecondsSinceEpoch.toString(),
            name: _nameController.text,
            host: _hostController.text,
            port: int.tryParse(_portController.text) ?? 22,
            username: _usernameController.text,
            authMethod: _authTypeIndex == 0 ? AuthMethod.password : AuthMethod.key,
          );

          if (_saveEnabled) {
            await Provider.of<ConnectionStore>(context, listen: false)
                .addConnection(conn, password: _passwordController.text);
          }

          if (mounted) {
            try {
              final sshService = Provider.of<SshService>(context, listen: false);
              await sshService.connect(conn, password: _passwordController.text);
              
              if (mounted) {
                Provider.of<ConnectionStore>(context, listen: false).setActiveConnection(conn);
                Navigator.pop(context);
              }
            } catch (e) {
              if (mounted) {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(content: Text('連線失敗: $e'), backgroundColor: Colors.redAccent),
                );
              }
            }
          }
        },
        style: ElevatedButton.styleFrom(
          backgroundColor: Colors.transparent,
          shadowColor: Colors.transparent,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.bolt, color: Colors.white, size: 20),
            const SizedBox(width: 8),
            Text(
              '連 線',
              style: TextStyle(color: Colors.white, fontSize: AppTheme.s(16), fontWeight: FontWeight.bold, letterSpacing: 2),
            ),
          ],
        ),
      ),
    );
  }
}
