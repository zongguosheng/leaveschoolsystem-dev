from docx import Document

doc = Document('XX职业技术学院学生工作一体化管理服务平台建设方案 (离校管理_宗国胜) .docx')
for para in doc.paragraphs:
    if para.text.strip():
        print(para.text)
