import { Injectable, Logger } from '@nestjs/common';
import * as PptxGenJS from 'pptxgenjs';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import * as fs from 'fs/promises';
import * as path from 'path';

export interface SlideData {
  title: string;
  subtitle?: string;
  content: string[];
  speakerNotes?: string;
  layout?: 'title' | 'content' | 'two-column' | 'image';
}

export interface PDFPageData {
  title: string;
  content: string;
  pageNumber: number;
}

/**
 * 文档渲染服务
 *
 * 将生成的内容渲染为 PPT/PDF
 */
@Injectable()
export class DocumentRendererService {
  private readonly logger = new Logger(DocumentRendererService.name);

  /**
   * 生成 PPT 文件
   */
  async generatePPT(
    slides: SlideData[],
    options: {
      title?: string;
      author?: string;
      theme?: 'education' | 'business' | 'minimal';
    } = {},
  ): Promise<Buffer> {
    const startTime = Date.now();

    try {
      const pptx = new PptxGenJS();

      // 设置文档属性
      pptx.title = options.title || 'CourseForge Presentation';
      pptx.author = options.author || 'CourseForge';
      pptx.company = 'CourseForge';

      // 应用主题
      this.applyTheme(pptx, options.theme || 'education');

      // 添加幻灯片
      for (const slide of slides) {
        this.addSlide(pptx, slide);
      }

      // 导出为 Buffer
      const buffer = await pptx.write({ outputType: 'nodebuffer' }) as Buffer;

      this.logger.log(`PPT 生成完成，共 ${slides.length} 页，耗时 ${Date.now() - startTime}ms`);
      return buffer;
    } catch (error) {
      this.logger.error(`PPT 生成失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 生成 PDF 文件
   */
  async generatePDF(
    pages: PDFPageData[],
    options: {
      title?: string;
      author?: string;
    } = {},
  ): Promise<Buffer> {
    const startTime = Date.now();

    try {
      const pdfDoc = await PDFDocument.create();
      const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
      const timesRomanBoldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

      for (const pageData of pages) {
        const page = pdfDoc.addPage([595.28, 841.89]); // A4 尺寸
        const { width, height } = page.getSize();

        // 标题
        page.drawText(pageData.title, {
          x: 50,
          y: height - 80,
          size: 24,
          font: timesRomanBoldFont,
          color: rgb(0.2, 0.2, 0.2),
        });

        // 内容
        const lines = this.wrapText(pageData.content, timesRomanFont, 12, width - 100);
        let yPosition = height - 120;

        for (const line of lines) {
          if (yPosition < 50) {
            // 添加新页
            const newPage = pdfDoc.addPage([595.28, 841.89]);
            yPosition = height - 50;
          }

          page.drawText(line, {
            x: 50,
            y: yPosition,
            size: 12,
            font: timesRomanFont,
            color: rgb(0.3, 0.3, 0.3),
          });

          yPosition -= 18;
        }

        // 页码
        page.drawText(`第 ${pageData.pageNumber} 页`, {
          x: width - 100,
          y: 30,
          size: 10,
          font: timesRomanFont,
          color: rgb(0.5, 0.5, 0.5),
        });
      }

      const pdfBytes = await pdfDoc.save();
      const buffer = Buffer.from(pdfBytes);

      this.logger.log(`PDF 生成完成，共 ${pages.length} 页，耗时 ${Date.now() - startTime}ms`);
      return buffer;
    } catch (error) {
      this.logger.error(`PDF 生成失败: ${error.message}`);
      throw error;
    }
  }

  /**
   * 应用 PPT 主题
   */
  private applyTheme(pptx: PptxGenJS, theme: 'education' | 'business' | 'minimal'): void {
    const themes = {
      education: {
        backgroundColor: 'F8F9FA',
        titleColor: '2C3E50',
        textColor: '34495E',
        accentColor: 'E74C3C',
      },
      business: {
        backgroundColor: 'FFFFFF',
        titleColor: '1A1A2E',
        textColor: '4A4A4A',
        accentColor: '0F3460',
      },
      minimal: {
        backgroundColor: 'FFFFFF',
        titleColor: '333333',
        textColor: '666666',
        accentColor: '3498DB',
      },
    };

    const colors = themes[theme];

    // 设置默认母版
    pptx.defineSlideMaster({
      title: 'MASTER_SLIDE',
      background: { color: colors.backgroundColor },
      objects: [],
    });
  }

  /**
   * 添加幻灯片
   */
  private addSlide(pptx: PptxGenJS, data: SlideData): void {
    const slide = pptx.addSlide();

    // 标题
    slide.addText(data.title, {
      x: 0.5,
      y: 0.5,
      w: '90%',
      h: 0.8,
      fontSize: 32,
      bold: true,
      color: '2C3E50',
    });

    // 副标题
    if (data.subtitle) {
      slide.addText(data.subtitle, {
        x: 0.5,
        y: 1.4,
        w: '90%',
        h: 0.5,
        fontSize: 18,
        color: '7F8C8D',
      });
    }

    // 内容
    if (data.content && data.content.length > 0) {
      const contentY = data.subtitle ? 2 : 1.5;
      slide.addText(
        data.content.map((item) => ({ text: item, options: { bullet: true } })),
        {
          x: 0.5,
          y: contentY,
          w: '90%',
          h: 4,
          fontSize: 16,
          color: '34495E',
          lineSpacing: 28,
        },
      );
    }

    // 演讲者备注
    if (data.speakerNotes) {
      slide.addNotes(data.speakerNotes);
    }
  }

  /**
   * 文本自动换行
   */
  private wrapText(
    text: string,
    font: any,
    fontSize: number,
    maxWidth: number,
  ): string[] {
    const words = text.split('');
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine + word;
      const width = font.widthOfTextAtSize(testLine, fontSize);

      if (width > maxWidth && currentLine !== '') {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }

    if (currentLine) {
      lines.push(currentLine);
    }

    return lines;
  }

  /**
   * 保存文件到临时目录
   */
  async saveToTemp(buffer: Buffer, filename: string): Promise<string> {
    const tempDir = path.join(process.cwd(), 'temp');
    await fs.mkdir(tempDir, { recursive: true });

    const filePath = path.join(tempDir, filename);
    await fs.writeFile(filePath, buffer);

    return filePath;
  }
}
