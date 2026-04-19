import PyPDF2
import io


def extract_text_from_pdf(file_obj) -> str:
    """Extract all text from an uploaded PDF file object."""
    try:
        reader = PyPDF2.PdfReader(file_obj)
        text_parts = []
        for page in reader.pages:
            text = page.extract_text()
            if text:
                text_parts.append(text.strip())
        full_text = "\n\n".join(text_parts)
        if not full_text.strip():
            raise ValueError("No readable text found in the PDF.")
        return full_text
    except Exception as e:
        raise ValueError(f"Failed to extract text from PDF: {str(e)}")
