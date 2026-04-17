import psycopg2
from datetime import datetime

# connect to database
conn = psycopg2.connect(
    dbname="terminalchat",
    user="divya",  
    host="localhost",
    port="5432"
)

cursor = conn.cursor()

def save_message(username: str, content: str):
    cursor.execute(
        "INSERT INTO messages (username, content) VALUES (%s, %s)",
        (username, content)
    )
    conn.commit()

def get_all_messages():
    cursor.execute("SELECT username, content, timestamp FROM messages ORDER BY timestamp ASC")
    rows = cursor.fetchall()
    return [
        {"username": row[0], "content": row[1], "timestamp": str(row[2])}
        for row in rows
    ]