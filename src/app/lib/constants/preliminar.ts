export const Preliminar = `\\documentclass[a4paper,11pt]{article}

%%%%%%%%%%%%%%%%%%% PACKAGES %%%%%%%%%%%%%%%%%%%%%%%%

% BÀSICS
\\usepackage[utf8]{inputenc}
\\usepackage[T1]{fontenc}
\\usepackage[catalan]{babel}
\\usepackage{amsmath,amssymb}
\\usepackage{hyperref}
\\usepackage{calc}
\\usepackage[catalan, capitalise]{cleveref}
\\usepackage[a4paper, total={6.35in, 8in}]{geometry}
% SENSE IDENTACIÓ PER DEFECTE
\\setlength{\\parskip}{1em}
\\setlength{\\parindent}{0pt}
\\setlength{\\footskip}{120pt}
% PER TAULES I GRÀFICS
\\usepackage{graphicx,epsfig}
\\usepackage{booktabs}
\\usepackage{float}
\\usepackage{array}
\\usepackage{multirow}
% PER PERSONALITZACIÓ D'ESTILS
\\usepackage{enumitem}
\\usepackage{bm}
\\usepackage{fancyhdr}
% PER FORMATS DE LA PÀGINA
\\usepackage{changepage}
\\usepackage{caption}
\\usepackage{subcaption}
% PER CALLOUTS, CITES I REPLICAR ESTILS DE NOTION
\\usepackage[dvipsnames]{xcolor}
\\usepackage[most,breakable]{tcolorbox}
\\usepackage[normalem]{ulem}
\\usepackage[autostyle,babel]{csquotes}
\\usepackage[framemethod=TikZ]{mdframed}
\\usepackage{fontawesome}
\\usepackage{mathabx}
\\newcommand{\\triangleavall}{\\scalebox{1.5}{$\\blacktriangledown$\\;}}
\\newcommand{\\Triangleavall}{\\scalebox{2}{$\\blacktriangledown$\\;}}
% SEPARACIÓ ABANS I DESPRÉS DE LES EQUACIONS
\\newlength{\\myeqskip}
\\setlength{\\myeqskip}{12pt}
\\AtBeginDocument{%
  \\setlength{\\abovedisplayskip}{\\myeqskip}
  \\setlength{\\belowdisplayskip}{\\myeqskip}
  \\setlength{\\abovedisplayshortskip}{\\myeqskip-2\\parskip}
  \\setlength{\\belowdisplayshortskip}{\\myeqskip}
}
% LINKS MÉS BONICS
\\hypersetup{
    colorlinks=true, 
    linkcolor=blue, 
    urlcolor=blue, 
    citecolor=blue
}
% CITES ESTILITZADES
\\newmdenv[
  leftline=true,
  topline=false,
  bottomline=false,
  rightline=false,
  linecolor=gray,
  linewidth=3pt,
  backgroundcolor=gray!5,
  skipabove=\\baselineskip,
  skipbelow=\\baselineskip,
  innerleftmargin=10pt,
  innerrightmargin=10pt,
  innertopmargin=10pt,
  innerbottommargin=10pt,
]{fancyquote}
% EXTRA: MARCA D'AIGUA (OPCIONAL)
\\usepackage{transparent}
\\usepackage{eso-pic}
\\AddToShipoutPictureBG{
  \\put(470,30){\\small \\transparent{0.4}
    \\href{https://fisicaubwiki.notion.site}{fisicaubwiki.notion.site}
  }
}

%%%%%%%%%%%%%%% CAPÇALERA INICIAL %%%%%%%%%%%%%%%%%%

\\title{Escriu el teu títol aquí}
\\author{I aquí el teu nom}
\\date{\\vspace{-1em}23 d'Abril de 2025}


%%%%%%%%%%%%%%%%%%%% DOCUMENT %%%%%%%%%%%%%%%%%%%%%%

\\begin{document}
\\maketitle

\\begin{abstract}
    L'objectiu d'aquest document és proporcionar un exemple base de document \\LaTeX
\\end{abstract}

\\section*{Introducció}
Bla Bla Bla

% ----> POSA EL CODI TEX GENERAT AQUÍ <----

\\end{document}`