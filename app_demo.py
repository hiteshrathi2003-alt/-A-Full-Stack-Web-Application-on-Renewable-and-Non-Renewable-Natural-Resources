# app_demo.py - Natural Resources Management System (DEMO MODE - No MongoDB)
# Runs completely without MongoDB - uses in-memory data

from flask import Flask, jsonify, request, render_template_string
from flask_cors import CORS
from datetime import datetime, timedelta
import random

app = Flask(__name__)
CORS(app)

# ==================== IN-MEMORY DATA ====================
memory_data = {
    'problems': [
        {
            "id": "1",
            "category": "water",
            "metric": "groundwater_stress",
            "value": 68.0,
            "unit": "percentage",
            "trend": "increasing",
            "regions_affected": ["Punjab", "Rajasthan", "Tamil Nadu"],
            "last_updated": datetime.utcnow().isoformat(),
            "year": 2026
        },
        {
            "id": "2",
            "category": "forest",
            "metric": "deforestation_rate",
            "value": 0.8,
            "unit": "percentage_per_year",
            "trend": "stable",
            "hotspots": ["Western Ghats", "Northeast"],
            "last_updated": datetime.utcnow().isoformat()
        },
        {
            "id": "3",
            "category": "soil",
            "metric": "soil_degradation",
            "value": 32.0,
            "unit": "percentage",
            "trend": "increasing",
            "causes": ["overgrazing", "deforestation", "improper irrigation"],
            "last_updated": datetime.utcnow().isoformat()
        }
    ],
    'prospects': [
        {
            "id": "1",
            "resource": "Solar Energy",
            "status": "High Growth",
            "potential_gw": 1250,
            "investment_required": "₹4.5 lakh crore",
            "jobs_potential": 850000,
            "policy_support": "National Solar Mission Phase-III",
            "status_type": "good"
        },
        {
            "id": "2",
            "resource": "Wind Energy",
            "status": "Expanding",
            "potential_gw": 430,
            "offshore_potential": 70,
            "states_leading": ["Gujarat", "Tamil Nadu", "Maharashtra"],
            "status_type": "good"
        },
        {
            "id": "3",
            "resource": "Critical Minerals",
            "status": "Strategic Reserve",
            "reserve_years": 11.5,
            "minerals": ["Lithium", "Cobalt", "Rare Earth"],
            "import_dependency": "87%",
            "status_type": "warning"
        },
        {
            "id": "4",
            "resource": "Water Recycling",
            "status": "Policy Implementation",
            "current_reuse": 34,
            "target_2030": 50,
            "major_projects": ["AMRUT 2.0", "Jal Jeevan Mission"],
            "status_type": "good"
        },
        {
            "id": "5",
            "resource": "Afforestation",
            "status": "Active",
            "target_mha": 2.8,
            "current_cover": 24.3,
            "target_cover": 33.0,
            "schemes": ["CAMPA", "Green India Mission"],
            "status_type": "prospect"
        }
    ],
    'kpi': {
        "timestamp": datetime.utcnow().isoformat(),
        "metrics": {
            "water_stress_index": 68.0,
            "forest_cover_percent": 24.3,
            "renewable_share": 31.7,
            "mineral_reserve_years": 42,
            "carbon_intensity": 0.48,
            "biodiversity_index": 0.62
        }
    },
    'historical': []
}

# Generate historical data
for i in range(12):
    memory_data['historical'].append({
        "month": (datetime.utcnow() - timedelta(days=30*i)).strftime("%Y-%m"),
        "water_stress": round(65 + (i * 0.3), 1),
        "forest_cover": round(24.5 - (i * 0.02), 1),
        "renewable_share": round(28 + (i * 0.35), 1)
    })

# ==================== HTML DASHBOARD ====================
DASHBOARD_HTML = '''
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Natural Resources Management System</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
            min-height: 100vh;
        }
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        .header { 
            background: white; 
            border-radius: 20px; 
            padding: 30px; 
            margin-bottom: 30px; 
            box-shadow: 0 10px 30px rgba(0,0,0,0.1); 
            text-align: center;
        }
        .header h1 { color: #333; margin-bottom: 10px; }
        .header p { color: #666; }
        .stats-grid { 
            display: grid; 
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); 
            gap: 20px; 
            margin-bottom: 30px; 
        }
        .stat-card { 
            background: white; 
            border-radius: 15px; 
            padding: 20px; 
            box-shadow: 0 5px 15px rgba(0,0,0,0.1); 
            transition: transform 0.3s;
            text-align: center;
            cursor: pointer;
        }
        .stat-card:hover { transform: translateY(-5px); }
        .stat-card h3 { color: #555; margin-bottom: 10px; }
        .stat-card .value { 
            font-size: 2.5em; 
            font-weight: bold; 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }
        .api-section { 
            background: white; 
            border-radius: 20px; 
            padding: 25px; 
            margin-bottom: 30px; 
            box-shadow: 0 5px 15px rgba(0,0,0,0.1); 
        }
        .api-section h2 { margin-bottom: 20px; color: #333; }
        .endpoint-list { list-style: none; }
        .endpoint-list li { 
            padding: 12px; 
            border-bottom: 1px solid #eee; 
            font-family: monospace;
        }
        .endpoint-list li a { 
            color: #667eea; 
            text-decoration: none;
            font-weight: 500;
        }
        .endpoint-list li a:hover { text-decoration: underline; }
        button { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
            color: white; 
            border: none; 
            padding: 12px 24px; 
            border-radius: 8px; 
            cursor: pointer; 
            font-size: 16px; 
            margin-top: 15px;
            margin-right: 10px;
            transition: transform 0.2s;
        }
        button:hover { transform: translateY(-2px); box-shadow: 0 5px 15px rgba(0,0,0,0.2); }
        pre { 
            background: #f4f4f4; 
            padding: 15px; 
            border-radius: 10px; 
            overflow-x: auto; 
            margin-top: 15px;
            font-size: 12px;
            max-height: 400px;
            overflow-y: auto;
        }
        .mode-badge { 
            display: inline-block; 
            padding: 5px 12px; 
            border-radius: 20px; 
            font-size: 12px; 
            font-weight: bold; 
            margin-left: 10px;
            background: #ff9800;
            color: white;
        }
        .footer { text-align: center; margin-top: 30px; color: white; }
        .loading { text-align: center; padding: 20px; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🌿 National Natural Resources Management System</h1>
            <p>Government of India | Ministry of Environment, Forest and Climate Change</p>
            <span class="mode-badge">DEMO MODE (In-Memory)</span>
        </div>
        
        <div class="stats-grid" id="statsGrid">
            <div class="stat-card"><h3>💧 Water Stress Index</h3><div class="value" id="waterStress">--</div></div>
            <div class="stat-card"><h3>🌳 Forest Cover</h3><div class="value" id="forestCover">--</div></div>
            <div class="stat-card"><h3>⚡ Renewable Share</h3><div class="value" id="renewableShare">--</div></div>
            <div class="stat-card"><h3>⛏️ Mineral Reserves</h3><div class="value" id="mineralReserves">--</div></div>
        </div>
        
        <div class="api-section">
            <h2>📡 API Endpoints</h2>
            <ul class="endpoint-list">
                <li><a href="/api/health">GET /api/health</a> - System health check</li>
                <li><a href="/api/kpi/current">GET /api/kpi/current</a> - Current KPI metrics</li>
                <li><a href="/api/problems">GET /api/problems</a> - Resource problems</li>
                <li><a href="/api/prospects">GET /api/prospects</a> - Resource prospects</li>
                <li><a href="/api/historical">GET /api/historical</a> - Historical trends</li>
                <li><a href="/api/aggregate/stats">GET /api/aggregate/stats</a> - Aggregate statistics</li>
            </ul>
            <button onclick="testAPI()">🧪 Test All APIs</button>
            <button onclick="simulateUpdate()">🔄 Simulate Data Update</button>
            <button onclick="resetData()">🔄 Reset Data</button>
            <pre id="output">Click a button to test API responses...</pre>
        </div>
        
        <div class="footer">
            <p>© 2025 Ministry of Environment, Forest and Climate Change | India</p>
            <p><small>Running in DEMO mode - No database required</small></p>
        </div>
    </div>
    
    <script>
        async function loadKPI() {
            try {
                const response = await fetch('/api/kpi/current');
                const data = await response.json();
                if (data.metrics) {
                    document.getElementById('waterStress').innerHTML = data.metrics.water_stress_index + '%';
                    document.getElementById('forestCover').innerHTML = data.metrics.forest_cover_percent + '%';
                    document.getElementById('renewableShare').innerHTML = data.metrics.renewable_share + '%';
                    document.getElementById('mineralReserves').innerHTML = data.metrics.mineral_reserve_years + ' years';
                }
            } catch(e) {
                console.error('Error loading KPI:', e);
            }
        }
        
        async function testAPI() {
            const output = document.getElementById('output');
            output.textContent = '🔄 Testing APIs...\\n\\n';
            
            const endpoints = [
                '/api/health', 
                '/api/kpi/current', 
                '/api/problems', 
                '/api/prospects',
                '/api/historical?limit=3',
                '/api/aggregate/stats'
            ];
            
            for (const endpoint of endpoints) {
                try {
                    const response = await fetch(endpoint);
                    const data = await response.json();
                    const status = response.ok ? '✅' : '⚠️';
                    output.textContent += `${status} ${endpoint}\\n`;
                    output.textContent += `   Response: ${JSON.stringify(data, null, 2).substring(0, 300)}${JSON.stringify(data, null, 2).length > 300 ? '...' : ''}\\n\\n`;
                } catch(e) {
                    output.textContent += `❌ ${endpoint}: Error - ${e.message}\\n\\n`;
                }
            }
            
            output.scrollTop = output.scrollHeight;
        }
        
        async function simulateUpdate() {
            const output = document.getElementById('output');
            output.textContent = '🔄 Simulating data update...\\n';
            
            try {
                const response = await fetch('/api/simulate/update', { method: 'POST' });
                const data = await response.json();
                output.textContent += `✅ Update result: ${JSON.stringify(data, null, 2)}\\n`;
                await loadKPI();
                output.textContent += `📊 KPI data refreshed!\\n`;
            } catch(e) {
                output.textContent += `❌ Update failed: ${e.message}\\n`;
            }
        }
        
        async function resetData() {
            const output = document.getElementById('output');
            output.textContent = '🔄 Resetting data...\\n';
            
            try {
                const response = await fetch('/api/reset', { method: 'POST' });
                const data = await response.json();
                output.textContent += `✅ Reset result: ${JSON.stringify(data, null, 2)}\\n`;
                await loadKPI();
                output.textContent += `📊 Data reset to initial values!\\n`;
            } catch(e) {
                output.textContent += `❌ Reset failed: ${e.message}\\n`;
            }
        }
        
        // Load KPI on page load and every 30 seconds
        loadKPI();
        setInterval(loadKPI, 30000);
    </script>
</body>
</html>
'''

# ==================== API ENDPOINTS ====================

@app.route('/')
def index():
    """Serve the main dashboard page"""
    return render_template_string(DASHBOARD_HTML)

@app.route('/api/health', methods=['GET'])
def health_check():
    """API health endpoint"""
    return jsonify({
        "status": "healthy",
        "mode": "DEMO (in-memory)",
        "mongodb_required": False,
        "timestamp": datetime.utcnow().isoformat(),
        "endpoints_available": 8
    })

@app.route('/api/kpi/current', methods=['GET'])
def get_current_kpi():
    """Fetch current KPI metrics"""
    return jsonify(memory_data['kpi'])

@app.route('/api/problems', methods=['GET'])
def get_problems():
    """Fetch all resource problems"""
    return jsonify(memory_data['problems'])

@app.route('/api/problems/<category>', methods=['GET'])
def get_problem_by_category(category):
    """Fetch specific problem category"""
    problem = next((p for p in memory_data['problems'] if p['category'] == category), None)
    if problem:
        return jsonify(problem)
    return jsonify({"error": f"Category '{category}' not found"}), 404

@app.route('/api/prospects', methods=['GET'])
def get_prospects():
    """Fetch all resource prospects"""
    prospects = memory_data['prospects'].copy()
    
    # Optional query parameters for filtering
    status_filter = request.args.get('status_type')
    if status_filter:
        prospects = [p for p in prospects if p.get('status_type') == status_filter]
    
    return jsonify(prospects)

@app.route('/api/historical', methods=['GET'])
def get_historical_data():
    """Fetch historical trends for charts"""
    metric = request.args.get('metric', 'water_stress')
    limit = int(request.args.get('limit', 12))
    
    historical = sorted(memory_data['historical'], key=lambda x: x['month'], reverse=True)[:limit]
    return jsonify(historical)

@app.route('/api/aggregate/stats', methods=['GET'])
def get_aggregate_stats():
    """Get aggregate statistics"""
    from collections import defaultdict
    
    stats_dict = defaultdict(lambda: {"count": 0, "total_potential": 0})
    
    for p in memory_data['prospects']:
        status = p.get('status_type', 'unknown')
        stats_dict[status]["count"] += 1
        if 'potential_gw' in p:
            stats_dict[status]["total_potential"] += p['potential_gw']
    
    stats = [
        {
            "status_type": k, 
            "count": v["count"], 
            "avg_potential_gw": round(v["total_potential"] / v["count"], 2) if v["count"] > 0 else 0
        }
        for k, v in stats_dict.items()
    ]
    return jsonify(stats)

@app.route('/api/simulate/update', methods=['POST'])
def simulate_data_update():
    """Simulate real-time data updates"""
    try:
        # Update water stress with slight variation
        for problem in memory_data['problems']:
            if problem['category'] == 'water':
                new_value = problem['value'] + random.uniform(-3, 3)
                problem['value'] = round(max(0, min(100, new_value)), 1)
                problem['last_updated'] = datetime.utcnow().isoformat()
                
                # Update KPI
                memory_data['kpi']['metrics']['water_stress_index'] = problem['value']
                memory_data['kpi']['timestamp'] = datetime.utcnow().isoformat()
        
        # Update forest cover
        for problem in memory_data['problems']:
            if problem['category'] == 'forest':
                new_value = problem['value'] + random.uniform(-0.1, 0.1)
                problem['value'] = round(max(0, min(5, new_value)), 2)
        
        # Add to historical
        memory_data['historical'].append({
            "month": datetime.utcnow().strftime("%Y-%m"),
            "water_stress": memory_data['problems'][0]['value'],
            "forest_cover": round(24.3 + random.uniform(-0.2, 0.2), 1),
            "renewable_share": round(31.7 + random.uniform(-0.5, 0.5), 1)
        })
        
        # Keep only last 24 months
        if len(memory_data['historical']) > 24:
            memory_data['historical'] = memory_data['historical'][-24:]
        
        return jsonify({
            "success": True, 
            "message": "Data simulation updated successfully",
            "demo_mode": True,
            "new_water_stress": memory_data['problems'][0]['value']
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/reset', methods=['POST'])
def reset_data():
    """Reset all data to initial values"""
    global memory_data
    
    # Reset problems
    memory_data['problems'] = [
        {
            "id": "1",
            "category": "water",
            "metric": "groundwater_stress",
            "value": 68.0,
            "unit": "percentage",
            "trend": "increasing",
            "regions_affected": ["Punjab", "Rajasthan", "Tamil Nadu"],
            "last_updated": datetime.utcnow().isoformat(),
            "year": 2026
        },
        {
            "id": "2",
            "category": "forest",
            "metric": "deforestation_rate",
            "value": 0.8,
            "unit": "percentage_per_year",
            "trend": "stable",
            "hotspots": ["Western Ghats", "Northeast"],
            "last_updated": datetime.utcnow().isoformat()
        },
        {
            "id": "3",
            "category": "soil",
            "metric": "soil_degradation",
            "value": 32.0,
            "unit": "percentage",
            "trend": "increasing",
            "causes": ["overgrazing", "deforestation", "improper irrigation"],
            "last_updated": datetime.utcnow().isoformat()
        }
    ]
    
    # Reset KPI
    memory_data['kpi'] = {
        "timestamp": datetime.utcnow().isoformat(),
        "metrics": {
            "water_stress_index": 68.0,
            "forest_cover_percent": 24.3,
            "renewable_share": 31.7,
            "mineral_reserve_years": 42,
            "carbon_intensity": 0.48,
            "biodiversity_index": 0.62
        }
    }
    
    # Reset historical
    memory_data['historical'] = []
    for i in range(12):
        memory_data['historical'].append({
            "month": (datetime.utcnow() - timedelta(days=30*i)).strftime("%Y-%m"),
            "water_stress": round(65 + (i * 0.3), 1),
            "forest_cover": round(24.5 - (i * 0.02), 1),
            "renewable_share": round(28 + (i * 0.35), 1)
        })
    
    return jsonify({"success": True, "message": "Data reset to initial values"})

@app.errorhandler(404)
def not_found(error):
    return jsonify({
        "error": "Endpoint not found",
        "available_endpoints": [
            "/",
            "/api/health",
            "/api/kpi/current",
            "/api/problems",
            "/api/prospects",
            "/api/historical",
            "/api/aggregate/stats",
            "/api/simulate/update",
            "/api/reset"
        ]
    }), 404

# ==================== MAIN ====================
if __name__ == '__main__':
    print("\n" + "="*60)
    print("🌿 NATIONAL NATURAL RESOURCES MANAGEMENT SYSTEM")
    print("="*60)
    print("🚀 Server running at: http://localhost:5000")
    print("📊 Mode: DEMO (In-Memory - No MongoDB Required)")
    print("\n📡 Available API Endpoints:")
    print("   GET  /                    - Web Dashboard")
    print("   GET  /api/health          - Health Check")
    print("   GET  /api/kpi/current     - Current KPI Metrics")
    print("   GET  /api/problems        - Resource Problems")
    print("   GET  /api/prospects       - Resource Prospects")
    print("   GET  /api/historical      - Historical Trends")
    print("   GET  /api/aggregate/stats - Statistics")
    print("   POST /api/simulate/update - Simulate Data Update")
    print("   POST /api/reset           - Reset Data")
    print("="*60)
    print("\n💡 Quick Start:")
    print("   1. Open http://localhost:5000 in your browser")
    print("   2. Click 'Test All APIs' to verify endpoints")
    print("   3. Click 'Simulate Data Update' to see live changes")
    print("\n✅ No MongoDB installation required!")
    print("="*60 + "\n")
    
    app.run(debug=True, host='0.0.0.0', port=5000)