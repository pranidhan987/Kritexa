import requests

url = "http://localhost:8000/evaluate"

files = {
    'questions': ('questions.pdf', open('test_files/questions.pdf', 'rb'), 'application/pdf'),
    'answer_key': ('answer_key.pdf', open('test_files/answer_key.pdf', 'rb'), 'application/pdf'),
    'student_answers': ('student_answers.pdf', open('test_files/student_answers.pdf', 'rb'), 'application/pdf')
}

print("Sending request to API...")
try:
    response = requests.post(url, files=files)
    print(f"Status Code: {response.status_code}")
    import json
    print(json.dumps(response.json(), indent=2))
except Exception as e:
    print(f"Error: {e}")
