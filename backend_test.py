#!/usr/bin/env python3
"""
Backend API Testing Script
Tests the /api/status endpoints to verify the optimization changes
"""

import requests
import json
import sys
from datetime import datetime
import uuid

# Use the production backend URL from frontend .env
BACKEND_URL = "https://code-explorer-197.preview.emergentagent.com"
API_BASE = f"{BACKEND_URL}/api"

def test_backend_health():
    """Test if backend is reachable"""
    print("🔍 Testing backend health...")
    try:
        response = requests.get(f"{API_BASE}/", timeout=10)
        if response.status_code == 200:
            print("✅ Backend is healthy and reachable")
            print(f"   Response: {response.json()}")
            return True
        else:
            print(f"❌ Backend health check failed with status {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Backend health check failed: {str(e)}")
        return False

def test_post_status():
    """Test POST /api/status endpoint"""
    print("\n🔍 Testing POST /api/status...")
    
    test_data = {
        "client_name": f"test_client_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
    }
    
    try:
        response = requests.post(f"{API_BASE}/status", json=test_data, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            print("✅ POST /api/status successful")
            print(f"   Created status check with ID: {data.get('id')}")
            print(f"   Client name: {data.get('client_name')}")
            print(f"   Timestamp: {data.get('timestamp')}")
            
            # Verify response structure
            required_fields = ['id', 'client_name', 'timestamp']
            missing_fields = [field for field in required_fields if field not in data]
            if missing_fields:
                print(f"⚠️  Missing fields in response: {missing_fields}")
                return False, None
            
            # Verify no MongoDB _id in response
            if '_id' in data:
                print("❌ Response contains MongoDB _id field - optimization failed!")
                return False, None
            else:
                print("✅ No MongoDB _id in response - optimization working correctly")
            
            return True, data
        else:
            print(f"❌ POST /api/status failed with status {response.status_code}")
            print(f"   Response: {response.text}")
            return False, None
            
    except Exception as e:
        print(f"❌ POST /api/status failed: {str(e)}")
        return False, None

def test_get_status():
    """Test GET /api/status endpoint"""
    print("\n🔍 Testing GET /api/status...")
    
    try:
        response = requests.get(f"{API_BASE}/status", timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            print("✅ GET /api/status successful")
            print(f"   Retrieved {len(data)} status checks")
            
            if len(data) > 0:
                # Check first item structure
                first_item = data[0]
                print(f"   Sample item: {first_item}")
                
                # Verify no MongoDB _id in any response items
                for i, item in enumerate(data):
                    if '_id' in item:
                        print(f"❌ Item {i} contains MongoDB _id field - optimization failed!")
                        return False
                
                print("✅ No MongoDB _id in any response items - optimization working correctly")
                
                # Verify response structure
                required_fields = ['id', 'client_name', 'timestamp']
                missing_fields = [field for field in required_fields if field not in first_item]
                if missing_fields:
                    print(f"⚠️  Missing fields in response items: {missing_fields}")
                    return False
                
            else:
                print("   No status checks found (empty database)")
            
            return True
        else:
            print(f"❌ GET /api/status failed with status {response.status_code}")
            print(f"   Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ GET /api/status failed: {str(e)}")
        return False

def run_status_flow_test():
    """Run complete /api/status flow test"""
    print("=" * 60)
    print("🚀 BACKEND /api/status FLOW TEST")
    print("=" * 60)
    
    # Test 1: Backend Health
    health_ok = test_backend_health()
    if not health_ok:
        print("\n❌ CRITICAL: Backend is not reachable. Cannot proceed with testing.")
        return False
    
    # Test 2: POST /api/status
    post_ok, created_item = test_post_status()
    
    # Test 3: GET /api/status
    get_ok = test_get_status()
    
    # Summary
    print("\n" + "=" * 60)
    print("📊 TEST SUMMARY")
    print("=" * 60)
    
    tests = [
        ("Backend Health", health_ok),
        ("POST /api/status", post_ok),
        ("GET /api/status", get_ok)
    ]
    
    all_passed = True
    for test_name, passed in tests:
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"{test_name:20} {status}")
        if not passed:
            all_passed = False
    
    print("\n" + "=" * 60)
    if all_passed:
        print("🎉 ALL TESTS PASSED - /api/status optimization working correctly!")
        print("✅ MongoDB _id exclusion is working as expected")
        print("✅ No regressions introduced by the backend change")
    else:
        print("❌ SOME TESTS FAILED - Issues detected with /api/status flow")
    print("=" * 60)
    
    return all_passed

if __name__ == "__main__":
    success = run_status_flow_test()
    sys.exit(0 if success else 1)