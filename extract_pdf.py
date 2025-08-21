import PyPDF2
import sys

def extract_pdf_text(pdf_path):
    try:
        with open(pdf_path, 'rb') as file:
            reader = PyPDF2.PdfReader(file)
            text = ""
            for page in reader.pages:
                page_text = page.extract_text()
                # Handle surrogate characters
                try:
                    text += page_text
                except UnicodeEncodeError:
                    # Clean the text by removing problematic characters
                    cleaned_text = page_text.encode('utf-8', errors='ignore').decode('utf-8')
                    text += cleaned_text
            return text
    except Exception as e:
        print(f"Error: {e}")
        return None

if __name__ == "__main__":
    pdf_path = "Hackathon_specifications.pdf"
    text = extract_pdf_text(pdf_path)
    if text:
        try:
            with open("hackathon_specs.txt", "w", encoding="utf-8") as f:
                f.write(text)
            print("PDF text extracted successfully to hackathon_specs.txt")
        except UnicodeEncodeError:
            # Fallback to ASCII encoding
            with open("hackathon_specs.txt", "w", encoding="ascii", errors="ignore") as f:
                f.write(text)
            print("PDF text extracted successfully to hackathon_specs.txt (ASCII encoding)")
    else:
        print("Failed to extract PDF text")
