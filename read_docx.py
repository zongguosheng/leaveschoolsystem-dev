import zipfile
import xml.etree.ElementTree as ET
import os
import sys

os.chdir('D:/work/leaveschoolsystem')

docx_path = 'XX职业技术学院学生工作一体化管理服务平台建设方案 (离校管理_宗国胜) .docx'

try:
    with zipfile.ZipFile(docx_path, 'r') as z:
        xml_content = z.read('word/document.xml')

    print('XML size:', len(xml_content), 'bytes', file=sys.stderr)

    root = ET.fromstring(xml_content)

    # Extract all text
    ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}

    # Find body
    body = root.find('.//{http://schemas.openxmlformats.org/wordprocessingml/2006/main}body')

    if body is not None:
        paragraphs = []

        for child in body:
            tag = child.tag.split('}')[-1] if '}' in child.tag else child.tag

            if tag == 'p':
                # Extract text from paragraph
                texts = []
                for elem in child.iter():
                    elem_tag = elem.tag.split('}')[-1] if '}' in elem.tag else elem.tag
                    if elem_tag == 't' and elem.text:
                        texts.append(elem.text)
                    elif elem_tag == 'br':
                        texts.append('\n')

                para_text = ''.join(texts).strip()
                if para_text:
                    paragraphs.append(para_text)

        # Print first 500 paragraphs
        for i, p in enumerate(paragraphs[:500]):
            print(f"{i+1}. {p}")
    else:
        print("Body not found")

except Exception as e:
    print(f"Error: {e}", file=sys.stderr)
    import traceback
    traceback.print_exc(file=sys.stderr)
