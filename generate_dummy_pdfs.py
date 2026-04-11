from reportlab.pdfgen import canvas
import os

def create_pdf(filename, title, text_lines):
    c = canvas.Canvas(filename)
    c.setFont("Helvetica-Bold", 16)
    c.drawString(50, 800, title)
    c.setFont("Helvetica", 12)
    y = 760
    for line in text_lines:
        c.drawString(50, y, line)
        y -= 25
    c.save()

os.makedirs("test_files", exist_ok=True)

# 1. Questions
create_pdf(
    "test_files/questions.pdf",
    "Physics Midterm Exam",
    [
        "Q1. Describe the process of photosynthesis. (10 marks)",
        "Q2. What is Newton's Second Law of Motion? Explain with an example. (10 marks)"
    ]
)

# 2. Answer Key
create_pdf(
    "test_files/answer_key.pdf",
    "Answer Key - Physics Midterm",
    [
        "Q1. Photosynthesis is the process by which green plants and some other organisms",
        "use sunlight to synthesize foods from carbon dioxide and water.",
        "It generally involves the green pigment chlorophyll and generates oxygen as a byproduct.",
        "Marks: 10/10 if conceptualized correctly.",
        "",
        "Q2. Newton's Second Law of Motion states that the rate of change of momentum of a body",
        "over time is directly proportional to the force applied, and occurs in the same direction.",
        "F = ma. Example: Pushing a car gets easier if more people help (more force = more acceleration)."
    ]
)

# 3. Student Answers
create_pdf(
    "test_files/student_answers.pdf",
    "Student Submission: John Doe",
    [
        "Answer 1: Photosynthesis is how plants make food. They take in sunlight, water, and",
        "carbon dioxide from the air. Using a green thing called chlorophyll, they mix it all",
        "together to make sugar and let out oxygen for us to breathe.",
        "",
        "Answer 2: The second law of Newton says that action has an equal and opposite reaction.",
        "Like if I push a wall, the wall pushes me back with the exact same amount of force."
    ]
)

print("Generated dummy PDFs in test_files/")
