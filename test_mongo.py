# test_mongo.py - Test MongoDB connection
from pymongo import MongoClient
from pymongo.errors import ConnectionFailure

print("Testing MongoDB connection...")

try:
    # Try to connect
    client = MongoClient('mongodb://localhost:27017/', serverSelectionTimeoutMS=5000)
    client.admin.command('ping')
    print("✅ MongoDB is running and accessible!")
    print(f"   Server info: {client.server_info()['version']}")
    
except ConnectionFailure as e:
    print(f"❌ Cannot connect to MongoDB: {e}")
    print("\n💡 To fix this:")
    print("   1. Install MongoDB from: https://www.mongodb.com/try/download/community")
    print("   2. Start MongoDB service")
    print("   3. Run 'mongod' in a separate terminal")
    
except ImportError as e:
    print(f"❌ PyMongo not installed: {e}")
    print("\n💡 Install PyMongo:")
    print("   pip install pymongo")