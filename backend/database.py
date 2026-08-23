import psycopg2


DB_CONFIG = {
    "host": "localhost",
    "port": 5432,
    "database": "aisoc",
    "user": "aisoc",
    "password": "aisoc_password",
}


def get_connection():
    return psycopg2.connect(**DB_CONFIG)
