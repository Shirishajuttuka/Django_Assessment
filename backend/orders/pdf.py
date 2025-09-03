from io import BytesIO
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

def build_receipt_pdf(order):
    buffer = BytesIO()
    p = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4

    y = height - 50
    p.setFont("Helvetica-Bold", 16)
    p.drawString(50, y, f"Receipt - Order #{order.id}")
    y -= 30
    p.setFont("Helvetica", 12)
    p.drawString(50, y, f"Status: {order.status}")
    y -= 20
    p.drawString(50, y, f"Total: {order.total_amount}")
    y -= 30

    p.setFont("Helvetica-Bold", 12)
    p.drawString(50, y, "Items:")
    y -= 20
    p.setFont("Helvetica", 11)
    for item in order.items.all():
        line = f"{item.product.name} x{item.quantity} @ {item.price}"
        p.drawString(60, y, line)
        y -= 18
        if y < 60:
            p.showPage()
            y = height - 50

    p.showPage()
    p.save()
    pdf = buffer.getvalue()
    buffer.close()
    return pdf
