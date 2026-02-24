import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { resume, coverLetter, name, jobTitle } = await req.json();

    const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${name} - Resume & Cover Letter</title>
        <style>
          body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 40px;
          }
          h1 {
            font-size: 24px;
            margin-bottom: 5px;
            color: #111;
          }
          h2 {
            font-size: 18px;
            color: #555;
            margin-bottom: 20px;
            font-weight: normal;
          }
          h3 {
            font-size: 20px;
            border-bottom: 2px solid #eee;
            padding-bottom: 10px;
            margin-top: 40px;
            margin-bottom: 20px;
            color: #222;
          }
          p {
            margin-bottom: 15px;
          }
          .document {
            margin-bottom: 60px;
          }
          @media print {
            body {
              padding: 0;
            }
            .page-break {
              page-break-before: always;
            }
          }
        </style>
      </head>
      <body>
        <div class="document">
          <h1>${name}</h1>
          <h2>${jobTitle}</h2>
          
          <h3>Resume Summary</h3>
          <div>${resume.replace(/\n/g, '<br>')}</div>
        </div>
        
        <div class="page-break"></div>
        
        <div class="document">
          <h3>Cover Letter</h3>
          <div>${coverLetter.replace(/\n/g, '<br>')}</div>
        </div>
      </body>
      </html>
    `;

    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html',
      },
    });
  } catch (error) {
    console.error('Error generating PDF HTML:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
