// Draws the formulas of js/math.js as SVG files, so that the display needs neither internet nor a math font.
// Only needed after a change here:
//   npm install --prefix /tmp/mj mathjax-full@3 && NODE_PATH=/tmp/mj/node_modules node tools/math_svg.js
// Each entry: the problem, then its two solutions. All of it is invented and only has to look terrible.
const fs = require("fs"), path = require("path");
const {mathjax} = require("mathjax-full/js/mathjax.js");
const {TeX} = require("mathjax-full/js/input/tex.js");
const {SVG} = require("mathjax-full/js/output/svg.js");
const {liteAdaptor} = require("mathjax-full/js/adaptors/liteAdaptor.js");
const {RegisterHTMLHandler} = require("mathjax-full/js/handlers/html.js");
const {AllPackages} = require("mathjax-full/js/input/tex/AllPackages.js");

const r = String.raw;
const PROBLEMS = [
    [r`\begin{gathered}\oint_{\partial\Omega}\frac{e^{i\pi\zeta(s)}\,\sqrt[3]{\Gamma(x+\tfrac34)}}{\ln\!\left(1+\sinh^2 x\right)}\,dx\;\cdot\;\sum_{n=1}^{\infty}\frac{(-1)^n}{n!}\binom{2n}{n}\\[4pt]{}-\lim_{\varepsilon\to0^+}\prod_{k=1}^{\infty}\left(1-\frac{\varepsilon^{2k}}{k^3}\right)^{\!-1/2}=\;?\end{gathered}`,
        r`\sqrt[3]{\frac{\pi^2}{7}}\,e^{-\gamma}`, r`42-\ln\sqrt{2\pi}`],
    [r`\begin{gathered}\int_0^{\infty}\!\!\int_{-\pi}^{\pi}\!\frac{\partial^4\Psi}{\partial\xi^2\,\partial\bar z^2}\,\frac{J_\nu(\xi)\cos^3\theta}{\sqrt{\xi^4+\theta^2}}\,d\theta\,d\xi\\[4pt]{}+\det\begin{pmatrix}\zeta(3)&i&\aleph_0\\-i&\nabla^2&\hbar\\e^{\pi}&\sqrt2&\varphi\end{pmatrix}=\;?\end{gathered}`,
        r`\frac{\zeta(3)}{8\pi\hbar}`, r`\varphi^{\,i\pi/4}-1`],
    [r`\begin{gathered}\sqrt{\,1+\cfrac{1}{2+\cfrac{\pi}{3+\cfrac{e^2}{4+\cdots}}}\,}\;\cdot\;\sum_{k=0}^{\infty}\frac{(4k)!\,(1103+26390k)}{(k!)^4\,396^{4k}}\\[4pt]{}\otimes\int_{\mathbb{R}^{11}}\!\!e^{-\|\mathbf{x}\|^2}\,d^{11}\mathbf{x}=\;?\end{gathered}`,
        r`\frac{9801}{2\sqrt2}\,\pi^{9/2}`, r`\sum_{p}\frac{1}{p^{11}}`],
    [r`\begin{gathered}R_{\mu\nu}-\tfrac12 R\,g_{\mu\nu}+\Lambda g_{\mu\nu}=\frac{8\pi G}{c^4}\sum_{\sigma\in S_{40}}\operatorname{sgn}(\sigma)\,T_{\mu\sigma(\nu)}\\[4pt]\Longrightarrow\;\iiint_{\mathcal{M}}\Gamma^{\lambda}_{\mu\nu}\,\frac{\partial^3 g^{\mu\nu}}{\partial x^{\lambda}\,\partial\tau^2}\sqrt{-g}\;d^4x=\;?\end{gathered}`,
        r`-\frac{\Lambda c^4}{8\pi G}`, r`\sqrt{40!}\;\tau^{\mu}_{\;\mu}`],
    [r`\begin{gathered}\frac{\partial\mathbf{u}}{\partial t}+(\mathbf{u}\cdot\nabla)\mathbf{u}=\nu\,\Delta\mathbf{u}-\frac{1}{\rho}\nabla p+\oint_{\gamma}\frac{\overline{f(z)}}{(z-z_0)^{n+1}}\,dz\\[4pt]\lim_{t\to\infty}\left\|\,\mathbf{u}(x,t)\,\right\|_{H^{s}(\mathbb{T}^3)}^{\,2/3}=\;?\end{gathered}`,
        r`\frac{2\pi i}{n!}\,\nu^{-2/3}`, r`e^{-\nu\lambda_1 t}\,\|\mathbf{u}_0\|`],
    [r`\begin{gathered}\bigoplus_{q\,\in\,\mathbb{P}}H^{q}\!\left(\overline{\mathcal{M}}_{g,n};\mathbb{Z}/q\mathbb{Z}\right)\;\cong\;\varprojlim_{k}\frac{\pi_{k}(S^{7})}{\left\langle\alpha^{k},\beta^{k!}\right\rangle}\\[4pt]\chi=\sum_{j=1}^{40}\int_{0}^{1}\frac{\operatorname{Li}_{j}(x)\,\ln^{3}(1-x)}{\sqrt[j]{x}}\,dx=\;?\end{gathered}`,
        r`(-1)^{g}\,\frac{B_{2g}}{2g}`, r`\operatorname{Li}_{3}\!\left(\tfrac{40}{3}\right)`]
];

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);
const doc = mathjax.document("", {InputJax: new TeX({packages: AllPackages}), OutputJax: new SVG({fontCache: "local"})});
const out = path.join(__dirname, "..", "media", "math");
fs.mkdirSync(out, {recursive: true});
PROBLEMS.forEach(function (problem, i) {
    problem.forEach(function (tex, part) {
        let svg = adaptor.innerHTML(doc.convert(tex, {display: true}));
        if (/data-mjx-error|merror/.test(svg)) throw Error("TeX error in " + tex);
        // as a mask it is stretched to its box, so only the viewBox counts
        svg = svg.replace(/ (style|role|focusable|aria-hidden)="[^"]*"/g, "").replace(/ data-[\w-]+="[^"]*"/g, "");
        fs.writeFileSync(path.join(out, (i + 1) + ["", "a", "b"][part] + ".svg"), svg + "\n");
    });
});
