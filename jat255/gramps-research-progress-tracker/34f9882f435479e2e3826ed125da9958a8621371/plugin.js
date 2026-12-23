var _=globalThis,z=_.ShadowRoot&&(_.ShadyCSS===void 0||_.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,C1=Symbol(),g1=new WeakMap,R=class{constructor(C,H,V){if(this._$cssResult$=!0,V!==C1)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=C,this.t=H}get styleSheet(){let C=this.o,H=this.t;if(z&&C===void 0){let V=H!==void 0&&H.length===1;V&&(C=g1.get(H)),C===void 0&&((this.o=C=new CSSStyleSheet).replaceSync(this.cssText),V&&g1.set(H,C))}return C}toString(){return this.cssText}},f1=r=>new R(typeof r=="string"?r:r+"",void 0,C1),H1=(r,...C)=>{let H=r.length===1?r[0]:C.reduce((V,L,M)=>V+(e=>{if(e._$cssResult$===!0)return e.cssText;if(typeof e=="number")return e;throw Error("Value passed to 'css' function must be a 'css' function result: "+e+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(L)+r[M+1],r[0]);return new R(H,r,C1)},k1=(r,C)=>{if(z)r.adoptedStyleSheets=C.map(H=>H instanceof CSSStyleSheet?H:H.styleSheet);else for(let H of C){let V=document.createElement("style"),L=_.litNonce;L!==void 0&&V.setAttribute("nonce",L),V.textContent=H.cssText,r.appendChild(V)}},V1=z?r=>r:r=>r instanceof CSSStyleSheet?(C=>{let H="";for(let V of C.cssRules)H+=V.cssText;return f1(H)})(r):r;var{is:x2,defineProperty:Z2,getOwnPropertyDescriptor:S2,getOwnPropertyNames:s2,getOwnPropertySymbols:u2,getPrototypeOf:c2}=Object,K=globalThis,b1=K.trustedTypes,h2=b1?b1.emptyScript:"",O2=K.reactiveElementPolyfillSupport,D=(r,C)=>r,L1={toAttribute(r,C){switch(C){case Boolean:r=r?h2:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,C){let H=r;switch(C){case Boolean:H=r!==null;break;case Number:H=r===null?null:Number(r);break;case Object:case Array:try{H=JSON.parse(r)}catch{H=null}}return H}},B1=(r,C)=>!x2(r,C),w1={attribute:!0,type:String,converter:L1,reflect:!1,useDefault:!1,hasChanged:B1};Symbol.metadata??=Symbol("metadata"),K.litPropertyMetadata??=new WeakMap;var c=class extends HTMLElement{static addInitializer(C){this._$Ei(),(this.l??=[]).push(C)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(C,H=w1){if(H.state&&(H.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(C)&&((H=Object.create(H)).wrapped=!0),this.elementProperties.set(C,H),!H.noAccessor){let V=Symbol(),L=this.getPropertyDescriptor(C,V,H);L!==void 0&&Z2(this.prototype,C,L)}}static getPropertyDescriptor(C,H,V){let{get:L,set:M}=S2(this.prototype,C)??{get(){return this[H]},set(e){this[H]=e}};return{get:L,set(e){let i=L?.call(this);M?.call(this,e),this.requestUpdate(C,i,V)},configurable:!0,enumerable:!0}}static getPropertyOptions(C){return this.elementProperties.get(C)??w1}static _$Ei(){if(this.hasOwnProperty(D("elementProperties")))return;let C=c2(this);C.finalize(),C.l!==void 0&&(this.l=[...C.l]),this.elementProperties=new Map(C.elementProperties)}static finalize(){if(this.hasOwnProperty(D("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(D("properties"))){let H=this.properties,V=[...s2(H),...u2(H)];for(let L of V)this.createProperty(L,H[L])}let C=this[Symbol.metadata];if(C!==null){let H=litPropertyMetadata.get(C);if(H!==void 0)for(let[V,L]of H)this.elementProperties.set(V,L)}this._$Eh=new Map;for(let[H,V]of this.elementProperties){let L=this._$Eu(H,V);L!==void 0&&this._$Eh.set(L,H)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(C){let H=[];if(Array.isArray(C)){let V=new Set(C.flat(1/0).reverse());for(let L of V)H.unshift(V1(L))}else C!==void 0&&H.push(V1(C));return H}static _$Eu(C,H){let V=H.attribute;return V===!1?void 0:typeof V=="string"?V:typeof C=="string"?C.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(C=>this.enableUpdating=C),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(C=>C(this))}addController(C){(this._$EO??=new Set).add(C),this.renderRoot!==void 0&&this.isConnected&&C.hostConnected?.()}removeController(C){this._$EO?.delete(C)}_$E_(){let C=new Map,H=this.constructor.elementProperties;for(let V of H.keys())this.hasOwnProperty(V)&&(C.set(V,this[V]),delete this[V]);C.size>0&&(this._$Ep=C)}createRenderRoot(){let C=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return k1(C,this.constructor.elementStyles),C}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(C=>C.hostConnected?.())}enableUpdating(C){}disconnectedCallback(){this._$EO?.forEach(C=>C.hostDisconnected?.())}attributeChangedCallback(C,H,V){this._$AK(C,V)}_$ET(C,H){let V=this.constructor.elementProperties.get(C),L=this.constructor._$Eu(C,V);if(L!==void 0&&V.reflect===!0){let M=(V.converter?.toAttribute!==void 0?V.converter:L1).toAttribute(H,V.type);this._$Em=C,M==null?this.removeAttribute(L):this.setAttribute(L,M),this._$Em=null}}_$AK(C,H){let V=this.constructor,L=V._$Eh.get(C);if(L!==void 0&&this._$Em!==L){let M=V.getPropertyOptions(L),e=typeof M.converter=="function"?{fromAttribute:M.converter}:M.converter?.fromAttribute!==void 0?M.converter:L1;this._$Em=L;let i=e.fromAttribute(H,M.type);this[L]=i??this._$Ej?.get(L)??i,this._$Em=null}}requestUpdate(C,H,V,L=!1,M){if(C!==void 0){let e=this.constructor;if(L===!1&&(M=this[C]),V??=e.getPropertyOptions(C),!((V.hasChanged??B1)(M,H)||V.useDefault&&V.reflect&&M===this._$Ej?.get(C)&&!this.hasAttribute(e._$Eu(C,V))))return;this.C(C,H,V)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(C,H,{useDefault:V,reflect:L,wrapped:M},e){V&&!(this._$Ej??=new Map).has(C)&&(this._$Ej.set(C,e??H??this[C]),M!==!0||e!==void 0)||(this._$AL.has(C)||(this.hasUpdated||V||(H=void 0),this._$AL.set(C,H)),L===!0&&this._$Em!==C&&(this._$Eq??=new Set).add(C))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(H){Promise.reject(H)}let C=this.scheduleUpdate();return C!=null&&await C,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[L,M]of this._$Ep)this[L]=M;this._$Ep=void 0}let V=this.constructor.elementProperties;if(V.size>0)for(let[L,M]of V){let{wrapped:e}=M,i=this[L];e!==!0||this._$AL.has(L)||i===void 0||this.C(L,void 0,M,i)}}let C=!1,H=this._$AL;try{C=this.shouldUpdate(H),C?(this.willUpdate(H),this._$EO?.forEach(V=>V.hostUpdate?.()),this.update(H)):this._$EM()}catch(V){throw C=!1,this._$EM(),V}C&&this._$AE(H)}willUpdate(C){}_$AE(C){this._$EO?.forEach(H=>H.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(C)),this.updated(C)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(C){return!0}update(C){this._$Eq&&=this._$Eq.forEach(H=>this._$ET(H,this[H])),this._$EM()}updated(C){}firstUpdated(C){}};c.elementStyles=[],c.shadowRootOptions={mode:"open"},c[D("elementProperties")]=new Map,c[D("finalized")]=new Map,O2?.({ReactiveElement:c}),(K.reactiveElementVersions??=[]).push("2.1.2");var o1=globalThis,P1=r=>r,q=o1.trustedTypes,y1=q?q.createPolicy("lit-html",{createHTML:r=>r}):void 0,$1="$lit$",g=`lit$${Math.random().toFixed(9).slice(2)}$`,N1="?"+g,g2=`<${N1}>`,B=document,$=()=>B.createComment(""),N=r=>r===null||typeof r!="object"&&typeof r!="function",a1=Array.isArray,f2=r=>a1(r)||typeof r?.[Symbol.iterator]=="function",M1=`[ 	
\f\r]`,E=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,T1=/-->/g,F1=/>/g,b=RegExp(`>|${M1}(?:([^\\s"'>=/]+)(${M1}*=${M1}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),R1=/'/g,D1=/"/g,W1=/^(?:script|style|textarea|title)$/i,d1=r=>(C,...H)=>({_$litType$:r,strings:C,values:H}),m=d1(1),Q2=d1(2),_2=d1(3),P=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),E1=new WeakMap,w=B.createTreeWalker(B,129);function I1(r,C){if(!a1(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return y1!==void 0?y1.createHTML(C):C}var k2=(r,C)=>{let H=r.length-1,V=[],L,M=C===2?"<svg>":C===3?"<math>":"",e=E;for(let i=0;i<H;i++){let t=r[i],A,a,d=-1,n=0;for(;n<t.length&&(e.lastIndex=n,a=e.exec(t),a!==null);)n=e.lastIndex,e===E?a[1]==="!--"?e=T1:a[1]!==void 0?e=F1:a[2]!==void 0?(W1.test(a[2])&&(L=RegExp("</"+a[2],"g")),e=b):a[3]!==void 0&&(e=b):e===b?a[0]===">"?(e=L??E,d=-1):a[1]===void 0?d=-2:(d=e.lastIndex-a[2].length,A=a[1],e=a[3]===void 0?b:a[3]==='"'?D1:R1):e===D1||e===R1?e=b:e===T1||e===F1?e=E:(e=b,L=void 0);let l=e===b&&r[i+1].startsWith("/>")?" ":"";M+=e===E?t+g2:d>=0?(V.push(A),t.slice(0,d)+$1+t.slice(d)+g+l):t+g+(d===-2?i:l)}return[I1(r,M+(r[H]||"<?>")+(C===2?"</svg>":C===3?"</math>":"")),V]},W=class r{constructor({strings:C,_$litType$:H},V){let L;this.parts=[];let M=0,e=0,i=C.length-1,t=this.parts,[A,a]=k2(C,H);if(this.el=r.createElement(A,V),w.currentNode=this.el.content,H===2||H===3){let d=this.el.content.firstChild;d.replaceWith(...d.childNodes)}for(;(L=w.nextNode())!==null&&t.length<i;){if(L.nodeType===1){if(L.hasAttributes())for(let d of L.getAttributeNames())if(d.endsWith($1)){let n=a[e++],l=L.getAttribute(d).split(g),x=/([.?@])?(.*)/.exec(n);t.push({type:1,index:M,name:x[2],strings:l,ctor:x[1]==="."?e1:x[1]==="?"?t1:x[1]==="@"?i1:T}),L.removeAttribute(d)}else d.startsWith(g)&&(t.push({type:6,index:M}),L.removeAttribute(d));if(W1.test(L.tagName)){let d=L.textContent.split(g),n=d.length-1;if(n>0){L.textContent=q?q.emptyScript:"";for(let l=0;l<n;l++)L.append(d[l],$()),w.nextNode(),t.push({type:2,index:++M});L.append(d[n],$())}}}else if(L.nodeType===8)if(L.data===N1)t.push({type:2,index:M});else{let d=-1;for(;(d=L.data.indexOf(g,d+1))!==-1;)t.push({type:7,index:M}),d+=g.length-1}M++}}static createElement(C,H){let V=B.createElement("template");return V.innerHTML=C,V}};function y(r,C,H=r,V){if(C===P)return C;let L=V!==void 0?H._$Co?.[V]:H._$Cl,M=N(C)?void 0:C._$litDirective$;return L?.constructor!==M&&(L?._$AO?.(!1),M===void 0?L=void 0:(L=new M(r),L._$AT(r,H,V)),V!==void 0?(H._$Co??=[])[V]=L:H._$Cl=L),L!==void 0&&(C=y(r,L._$AS(r,C.values),L,V)),C}var r1=class{constructor(C,H){this._$AV=[],this._$AN=void 0,this._$AD=C,this._$AM=H}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(C){let{el:{content:H},parts:V}=this._$AD,L=(C?.creationScope??B).importNode(H,!0);w.currentNode=L;let M=w.nextNode(),e=0,i=0,t=V[0];for(;t!==void 0;){if(e===t.index){let A;t.type===2?A=new I(M,M.nextSibling,this,C):t.type===1?A=new t.ctor(M,t.name,t.strings,this,C):t.type===6&&(A=new A1(M,this,C)),this._$AV.push(A),t=V[++i]}e!==t?.index&&(M=w.nextNode(),e++)}return w.currentNode=B,L}p(C){let H=0;for(let V of this._$AV)V!==void 0&&(V.strings!==void 0?(V._$AI(C,V,H),H+=V.strings.length-2):V._$AI(C[H])),H++}},I=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(C,H,V,L){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=C,this._$AB=H,this._$AM=V,this.options=L,this._$Cv=L?.isConnected??!0}get parentNode(){let C=this._$AA.parentNode,H=this._$AM;return H!==void 0&&C?.nodeType===11&&(C=H.parentNode),C}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(C,H=this){C=y(this,C,H),N(C)?C===p||C==null||C===""?(this._$AH!==p&&this._$AR(),this._$AH=p):C!==this._$AH&&C!==P&&this._(C):C._$litType$!==void 0?this.$(C):C.nodeType!==void 0?this.T(C):f2(C)?this.k(C):this._(C)}O(C){return this._$AA.parentNode.insertBefore(C,this._$AB)}T(C){this._$AH!==C&&(this._$AR(),this._$AH=this.O(C))}_(C){this._$AH!==p&&N(this._$AH)?this._$AA.nextSibling.data=C:this.T(B.createTextNode(C)),this._$AH=C}$(C){let{values:H,_$litType$:V}=C,L=typeof V=="number"?this._$AC(C):(V.el===void 0&&(V.el=W.createElement(I1(V.h,V.h[0]),this.options)),V);if(this._$AH?._$AD===L)this._$AH.p(H);else{let M=new r1(L,this),e=M.u(this.options);M.p(H),this.T(e),this._$AH=M}}_$AC(C){let H=E1.get(C.strings);return H===void 0&&E1.set(C.strings,H=new W(C)),H}k(C){a1(this._$AH)||(this._$AH=[],this._$AR());let H=this._$AH,V,L=0;for(let M of C)L===H.length?H.push(V=new r(this.O($()),this.O($()),this,this.options)):V=H[L],V._$AI(M),L++;L<H.length&&(this._$AR(V&&V._$AB.nextSibling,L),H.length=L)}_$AR(C=this._$AA.nextSibling,H){for(this._$AP?.(!1,!0,H);C!==this._$AB;){let V=P1(C).nextSibling;P1(C).remove(),C=V}}setConnected(C){this._$AM===void 0&&(this._$Cv=C,this._$AP?.(C))}},T=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(C,H,V,L,M){this.type=1,this._$AH=p,this._$AN=void 0,this.element=C,this.name=H,this._$AM=L,this.options=M,V.length>2||V[0]!==""||V[1]!==""?(this._$AH=Array(V.length-1).fill(new String),this.strings=V):this._$AH=p}_$AI(C,H=this,V,L){let M=this.strings,e=!1;if(M===void 0)C=y(this,C,H,0),e=!N(C)||C!==this._$AH&&C!==P,e&&(this._$AH=C);else{let i=C,t,A;for(C=M[0],t=0;t<M.length-1;t++)A=y(this,i[V+t],H,t),A===P&&(A=this._$AH[t]),e||=!N(A)||A!==this._$AH[t],A===p?C=p:C!==p&&(C+=(A??"")+M[t+1]),this._$AH[t]=A}e&&!L&&this.j(C)}j(C){C===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,C??"")}},e1=class extends T{constructor(){super(...arguments),this.type=3}j(C){this.element[this.name]=C===p?void 0:C}},t1=class extends T{constructor(){super(...arguments),this.type=4}j(C){this.element.toggleAttribute(this.name,!!C&&C!==p)}},i1=class extends T{constructor(C,H,V,L,M){super(C,H,V,L,M),this.type=5}_$AI(C,H=this){if((C=y(this,C,H,0)??p)===P)return;let V=this._$AH,L=C===p&&V!==p||C.capture!==V.capture||C.once!==V.once||C.passive!==V.passive,M=C!==p&&(V===p||L);L&&this.element.removeEventListener(this.name,this,V),M&&this.element.addEventListener(this.name,this,C),this._$AH=C}handleEvent(C){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,C):this._$AH.handleEvent(C)}},A1=class{constructor(C,H,V){this.element=C,this.type=6,this._$AN=void 0,this._$AM=H,this.options=V}get _$AU(){return this._$AM._$AU}_$AI(C){y(this,C)}};var b2=o1.litHtmlPolyfillSupport;b2?.(W,I),(o1.litHtmlVersions??=[]).push("3.3.3");var G1=(r,C,H)=>{let V=H?.renderBefore??C,L=V._$litPart$;if(L===void 0){let M=H?.renderBefore??null;V._$litPart$=L=new I(C.insertBefore($(),M),M,void 0,H??{})}return L._$AI(r),L};var p1=globalThis,f=class extends c{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let C=super.createRenderRoot();return this.renderOptions.renderBefore??=C.firstChild,C}update(C){let H=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(C),this._$Do=G1(H,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return P}};f._$litElement$=!0,f.finalized=!0,p1.litElementHydrateSupport?.({LitElement:f});var w2=p1.litElementPolyfillSupport;w2?.({LitElement:f});(p1.litElementVersions??=[]).push("4.2.2");var U1="M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z";var Q1="M16 17V19H2V17S2 13 9 13 16 17 16 17M12.5 7.5A3.5 3.5 0 1 0 9 11A3.5 3.5 0 0 0 12.5 7.5M15.94 13A5.32 5.32 0 0 1 18 17V19H22V17S22 13.37 15.94 13M15 4A3.39 3.39 0 0 0 13.07 4.59A5 5 0 0 1 13.07 10.41A3.39 3.39 0 0 0 15 11A3.5 3.5 0 0 0 15 4Z";var _1="M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z";var z1="M17,3H7A2,2 0 0,0 5,5V21L12,18L19,21V5C19,3.89 18.1,3 17,3Z";var K1="M19,19H5V8H19M16,1V3H8V1H6V3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3H18V1M17,12H12V17H17V12Z";var q1="M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M12 20C7.59 20 4 16.41 4 12S7.59 4 12 4 20 7.59 20 12 16.41 20 12 20M16.59 7.58L10 14.17L7.41 11.59L6 13L10 17L18 9L16.59 7.58Z";var j1="M11.03 19H5V5H7V7H17V5H19V9.5C19.72 9.8 20.4 10.24 21 10.82V5C21 3.9 20.11 3 19 3H14.82C14.4 1.84 13.3 1 12 1S9.6 1.84 9.18 3H5C3.9 3 3 3.9 3 5V19C3 20.11 3.9 21 5 21H13.06C12.65 20.74 12.26 20.45 11.9 20.1C11.57 19.76 11.27 19.39 11.03 19M12 3C12.55 3 13 3.45 13 4S12.55 5 12 5 11 4.55 11 4 11.45 3 12 3M20.31 17.9C20.75 17.21 21 16.38 21 15.5C21 13 19 11 16.5 11S12 13 12 15.5 14 20 16.5 20C17.37 20 18.19 19.75 18.88 19.32L22 22.39L23.39 21L20.31 17.9M16.5 18C15.12 18 14 16.88 14 15.5S15.12 13 16.5 13 19 14.12 19 15.5 17.88 18 16.5 18Z";var X1="M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2C6.47,2 2,6.47 2,12C2,17.53 6.47,22 12,22C17.53,22 22,17.53 22,12C22,6.47 17.53,2 12,2M14.59,8L12,10.59L9.41,8L8,9.41L10.59,12L8,14.59L9.41,16L12,13.41L14.59,16L16,14.59L13.41,12L16,9.41L14.59,8Z";var J1="M11,18H13V16H11V18M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,6A4,4 0 0,0 8,10H10A2,2 0 0,1 12,8A2,2 0 0,1 14,10C14,12 11,11.75 11,15H13C13,12.75 16,12.5 16,10A4,4 0 0,0 12,6Z";var Y1="M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z";var C2="M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M7,13H17V11H7";var H2="M5,3C3.89,3 3,3.89 3,5V19C3,20.11 3.89,21 5,21H19C20.11,21 21,20.11 21,19V5C21,3.89 20.11,3 19,3H5M5,5H19V19H5V5M7,7V9H17V7H7M7,11V13H17V11H7M7,15V17H14V15H7Z";var B2=[{handle:"father_handle",relation:"frel"},{handle:"mother_handle",relation:"mrel"}];function P2(r,C){let H=r.parent_family_list??[],V=H.map(M=>C.get(M)).filter(Boolean),L=V.map(M=>({family:M,child:M.child_ref_list?.find(e=>e.ref===r.handle)}));return B2.map(M=>{let e=L.filter(({family:A,child:a})=>A[M.handle]&&a?.[M.relation]==="Birth");if(new Set(e.map(({family:A})=>A[M.handle])).size>1)return{state:"review",reason:"Conflicting birth-parent links"};if(V.length!==H.length)return{state:"unavailable"};if(e.length){let A=e[0].family;return{handle:A[M.handle],family:A}}let t=L.find(({family:A})=>A[M.handle]);if(t){let A=t.child?.[M.relation];return{state:"review",reason:A?`Parent relationship: ${A}`:"Parent relationship needs review",family:t.family}}return{state:"missing",family:V.length===1?V[0]:void 0}})}function m1(r,C,H,V){let L=[[{key:"",person:r,ancestors:new Set([r.handle])}]];for(let M=1;M<=C;M++){let e=[];for(let i of L[M-1])i.person&&P2(i.person,V).forEach((t,A)=>{let d={key:i.key+A,child:i.person,family:t.family};if(!t.handle){e.push({...d,state:t.state,reason:t.reason});return}if(i.ancestors.has(t.handle)){e.push({...d,state:"review",reason:"Circular parent link"});return}let n=H.get(t.handle);e.push(n?{...d,person:n,ancestors:new Set([...i.ancestors,n.handle])}:{...d,state:"unavailable",pendingHandle:t.handle})});L.push(e)}return L}var V2={missing:0,recorded:1,cited:2},y2=["Vitals missing","Needs citation","Vitals cited"];function n1(r,C,H,{likelyLiving:V=!1,citations:L=new Map}={}){function M(o,v,Z,{preferred:u,proxies:s=[],family:Q,unknownReason:s1}={}){let u1=[...new Set(v.map(S=>S.ref).filter(Boolean))],J=u1.map(S=>H.get(S)).filter(Boolean),Y=J.filter(S=>S.type===Z),c1=J.filter(S=>s.includes(S.type)),O=Y.find(S=>S.handle===u)??Y[0]??c1[0];if(!O)return J.length<u1.length?{label:o,state:"unavailable",family:Q}:s1?{label:o,state:"review",reason:s1,family:Q}:{label:o,state:"missing",family:Q};let h1=O.type===Z?Y:c1,O1=new Set(h1.map(S=>JSON.stringify([S.profile?.date||S.date?.text||"",S.place||""])));return{label:o,event:O,family:Q,state:O.citation_list?.some(S=>L.get(S)?.media_list?.length)?"cited":"recorded",missingPlace:!O.place&&!O.profile?.place_name,proxy:O.type!==Z,review:O1.size>1,alternatives:O1.size>1?h1.filter(S=>S!==O):[]}}let e=(r.event_ref_list??[]).filter(o=>o.role==="Primary"||!o.role),i=M("Death",e,"Death",{preferred:r.event_ref_list?.[r.death_ref_index]?.ref,proxies:["Burial","Cremation"],unknownReason:"No death or burial is visible. Check whether a death record applies."}),t=[M("Birth",e,"Birth",{preferred:r.event_ref_list?.[r.birth_ref_index]?.ref,proxies:["Baptism","Christening"]}),V&&i.state==="review"?{...i,state:"excluded",reason:"Gramps estimates this person is living."}:i],A=[...new Set(r.family_list??[])];for(let o of A){let v=C.get(o);if(!v){t.push({label:"Marriage",state:"unavailable"});continue}if(v.father_handle!==r.handle&&v.mother_handle!==r.handle)continue;let Z=M("Marriage",v.event_ref_list??[],"Marriage",{family:v}),u=v.father_handle===r.handle?v.mother_handle:v.father_handle;u&&u!==r.handle&&(Z.spouseHandle=u),Z.state==="missing"&&v.type!=="Married"&&(Z.state=v.type==="Unmarried"?"excluded":"review",Z.reason=v.type==="Unmarried"?"Family recorded as unmarried.":"Check the status of this union."),t.push(Z)}t.some(o=>o.label==="Marriage")||t.push({label:"Marriage",state:"review",reason:"No marriage or established exclusion is visible."});let a=t.filter(o=>o.state in V2),d=a.filter(o=>o.state==="cited").length,n=t.some(o=>o.review||o.missingPlace||o.proxy||["review","unavailable"].includes(o.state)),l=Math.min(...a.map(o=>V2[o.state])),x=t.filter(o=>o.state==="excluded").length;return{items:t,cited:d,applicable:a.length,excluded:x,band:y2[l]??"Needs review",needsReview:n}}async function L2(r,C,H,{allowNotFound:V=!1}={}){let{data:L,error:M,errorDetail:e}=await r(`/api/${C}/?${new URLSearchParams(H)}`);if(V&&e?.status===404)return[];if(M||!Array.isArray(L))throw new Error("Gramps could not load the requested records.");return L}async function F(r,C,H,V,L,M){let e=[...new Set(H.filter(i=>i&&!V.has(i)))];for(let i=0;i<e.length;i+=50){let t=e.slice(i,i+50),A=await L2(r,C,{handles:t.join(","),...M&&{profile:M}});for(let a of t)V.add(a);for(let a of A)V.has(a.handle)&&L.set(a.handle,a)}}async function T2(r,C){try{let{data:H,error:V}=await r(`/api/living/${encodeURIComponent(C)}`);return!V&&H?.living===!0}catch{return!1}}async function M2(r,C,H){let[V]=await L2(r,"people",{gramps_id:C,profile:"self"},{allowNotFound:!0});if(!V)return null;let L=new Map([[V.handle,V]]),M=new Map,e=new Map,i=new Set([V.handle]),t=new Set,A=[[{person:V}]];for(let o=0;o<=H;o++){let Z=A[o].flatMap(s=>s.person?[s.person]:[]).flatMap(s=>[...s.family_list??[],...o<H?s.parent_family_list??[]:[]]);if(await F(r,"families",Z,t,M),o===H)break;let u=m1(V,o+1,L,M);await F(r,"people",u[o+1].map(s=>s.pendingHandle),i,L,"self"),A=m1(V,o+1,L,M)}let a=[...[...L.values()].flatMap(o=>(o.event_ref_list??[]).filter(v=>v.role==="Primary"||!v.role)),...[...M.values()].flatMap(o=>o.event_ref_list??[])];await F(r,"events",a.map(o=>o.ref),new Set,e,"self");let d=new Map;await F(r,"citations",[...e.values()].flatMap(o=>o.citation_list??[]),new Set,d);let n=new Map([...L].map(([o,v])=>[o,n1(v,M,e,{citations:d})])),l=[...L.values()].filter(o=>n.get(o.handle).items.some(v=>v.label==="Death"&&v.state==="review")),x=6;for(let o=0;o<l.length;o+=x)await Promise.all(l.slice(o,o+x).map(async v=>{await T2(r,v.handle)&&n.set(v.handle,n1(v,M,e,{likelyLiving:!0,citations:d}))}));return{root:V,rows:A,checklists:n,citations:d}}async function r2(r,C,H){let V=new Map,L=new Map,M=C.flatMap(e=>e.event?.citation_list??[]);for(let e of M){let i=H.get(e);i&&V.set(e,i)}return await F(r,"sources",[...V.values()].map(e=>e.source_handle),new Set,L),{citations:V,sources:L}}async function e2(r,C){let H=new Map;return await F(r,"people",C.map(V=>V.spouseHandle),new Set,H,"self"),H}var t2="Research Progress: Completion",i2="Done";function A2(r){return r.type===t2&&r.value===i2}function h(r){return r?.attribute_list?.some(A2)??!1}async function o2({apiGet:r,apiPut:C},H,V){let L=`/api/people/${encodeURIComponent(H)}`;for(let M=0;M<2;M++){let{data:e,error:i,etag:t}=await r(L);if(i||e?.handle!==H||!t)break;if(h(e)===V)return e.attribute_list??[];let A=(e.attribute_list??[]).filter(n=>!A2(n));V&&A.push({_class:"Attribute",type:t2,value:i2,private:!1,citation_list:[],note_list:[]});let a=t.replace(/:(br|deflate|gzip|zstd)"$/,'"'),d=await C(L,{...e,attribute_list:A},{headers:{"If-Match":a},dbChanged:!1});if(!d.error)return A;if(d.errorDetail?.status!==412)break}throw new Error("The research status could not be saved.")}function a2(r,C,H,V){let L=H==="all"?"":H.slice(0,C),M=2**(C-L.length),e=(parseInt(L,2)||0)*M,i=Math.max(1,M/64),t=Array.from({length:M/i},(a,d)=>({start:e+d*i,size:i,members:[],counts:new Map})),A=0;for(let a of r){if(!a.key.startsWith(L))continue;let d=parseInt(a.key,2)||0,n=t[Math.floor((d-e)/i)];n.members.push(a);let l=V(a);n.counts.set(l,(n.counts.get(l)??0)+1),a.person&&A++}return{generation:C,positions:M,identified:A,segments:t}}var d2=H1`
  :host {
    display: block;
    --research-ink: var(--md-sys-color-on-surface, #242c2a);
    --research-tile: color-mix(in oklab, var(--research-surface), var(--research-ink) 7%);
    --research-active: color-mix(in oklab, var(--research-surface), var(--research-ink) 17%);
    --research-missing: #f2a8bc;
    --research-recorded: #f4d681;
    --research-cited: #8ed9c8;
    --research-review: #c8b7f2;
    --research-unresolved: #bdc9da;
    --research-surface: var(--md-sys-color-surface-container, #edf0eb);
    color: var(--md-sys-color-on-surface, #242c2a);
    font: 15px/1.4 system-ui, sans-serif;
  }
  main { max-width: 74rem; margin: auto; padding: clamp(1rem, 3vw, 2rem); }
  h1 { margin: 0 0 1rem; font-size: clamp(1.6rem, 3vw, 2.25rem); }
  h2 { margin: 0 0 .35rem; font-size: 1.3rem; }
  .chart-toolbar, form, .counts, .legend { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem 1.25rem; }
  .chart-toolbar { align-items: end; margin-bottom: 1.5rem; }
  form { align-items: end; min-width: 0; }
  .chart-toolbar .legend {
    flex: 1 1 19rem;
    justify-content: flex-end;
    margin-block: 0;
  }
  @media (max-width: 730px) {
    .chart-toolbar .legend { justify-content: flex-start; }
  }
  label, .root-picker { display: grid; gap: .25rem; font-weight: 600; }
  input, select, button { font: inherit; }
  input, select, form button {
    padding: .5rem .65rem;
    border: 1px solid var(--md-sys-color-outline, #66716c);
    border-radius: .35rem;
    background: var(--md-sys-color-surface, #fff);
    color: inherit;
  }
  form button[type='submit'] { background: var(--md-sys-color-primary, #155f4b); color: var(--md-sys-color-on-primary, white); }
  .root-picker { min-width: 0; }
  .root-picker > grampsjs-form-select-object { position: absolute; }
  .root-control { display: flex; align-items: center; justify-content: space-between; gap: .75rem; text-align: start; }
  .root-control grampsjs-icon { width: 1em; height: 1em; flex: none; }
  button { cursor: pointer; }
  button:focus-visible, input:focus-visible, select:focus-visible, .chart-scroll:focus-visible, .branch-scroll:focus-visible {
    outline: 2px solid var(--md-sys-color-primary, #155f4b);
    outline-offset: 2px;
  }
  .counts { margin-block: .65rem; }
  .pedigree-panel {
    margin-block: .75rem;
    padding: clamp(.5rem, 2vw, 1rem);
    border-radius: .65rem;
    background: var(--research-surface);
  }
  .chart-scroll, .branch-scroll { overflow-x: auto; }
  .chart { display: grid; grid-template-columns: minmax(0, 1fr); gap: .2rem; }
  .chart-row { grid-column: 1; display: grid; grid-template-columns: 2.4rem minmax(0, 1fr); gap: .35rem; }
  .generation-label {
    align-self: center;
    color: var(--md-sys-color-on-surface-variant, #4f5a56);
    font-size: .72rem;
    white-space: nowrap;
  }
  .chart-row .generation-label { text-align: end; }
  .chart-track {
    display: grid;
    gap: 2px;
    grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
  }
  .chart[data-dense] .chart-track { column-gap: 1px; }
  .chart .cell.overview, .chart .cell.square { container-type: inline-size; }
  .chart[data-dense] .cell.square { inline-size: 100%; min-block-size: 1rem; border-radius: .15rem; }
  @container (max-width: 1rem) {
    .chart[data-dense] .cell-marks { visibility: hidden; }
  }
  @container (min-width: 1rem) and (max-width: 1.4rem) {
    .chart[data-dense] .cell-marks:has(.review-mark) { gap: .05em; font-size: .8em; }
  }
  .deep-lines, .range-pages { display: flex; flex-wrap: wrap; align-items: center; gap: .35rem; }
  .deep-lines { margin-bottom: .6rem; }
  .deep-chart { display: grid; gap: 3px; }
  .deep-row {
    display: grid;
    grid-template-columns: 2.9rem minmax(0, 1fr) clamp(4.1rem, 9vw, 6rem);
    align-items: center;
    gap: .3rem;
  }
  .deep-row .generation-label, .deep-count { text-align: end; }
  .deep-row .chart-track { gap: 1px; }
  .deep-count, .range-summary, .range-pages {
    color: var(--md-sys-color-on-surface-variant, #4f5a56);
    font-size: .75rem;
  }
  .deep-count { font-variant-numeric: tabular-nums; white-space: nowrap; font-size: .68rem; }
  .deep-segment {
    display: flex;
    min-width: 0;
    height: .95rem;
    padding: 0;
    border: 0;
    border-radius: .14rem;
    background: var(--status-bg, var(--research-tile));
    overflow: hidden;
  }
  .deep-segment > span { flex-basis: 0; min-width: 0; background: var(--status-bg); }
  .deep-segment[aria-pressed='true'], .deep-segment:focus-visible {
    outline: 2px solid var(--md-sys-color-primary, #155f4b);
    outline-offset: 0;
    z-index: 1;
  }
  [data-band='Beyond known parents'] {
    --status-bg: var(--research-tile);
    --status-ink: var(--research-ink);
  }
  .range-summary { margin: 0 0 .5rem; }
  .range-members { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 8rem), 1fr)); gap: .3rem; }
  .range-pages { justify-content: flex-end; margin-top: .5rem; }
  .branch-button, .detail-action {
    min-width: 0;
    border: 1px solid var(--md-sys-color-outline, #66716c);
    border-radius: .35rem;
    background: var(--md-sys-color-surface, #fff);
    color: inherit;
    overflow-wrap: anywhere;
    padding: .2rem .4rem;
  }
  .branch-button { font-size: .78rem; }
  .branch-button[aria-pressed='true'] {
    background: var(--research-active);
    border-color: var(--research-active);
    font-weight: 700;
  }
  .cell {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: .3rem;
    min-width: 0;
    padding: .2rem .35rem;
    border: 0;
    border-radius: .25rem;
    background: var(--status-bg, var(--research-tile));
    color: var(--status-ink, var(--md-sys-color-on-surface, #242c2a));
  }
  .cell[data-branch-tone='active'] { --status-strength: 92%; }
  .cell[data-branch-tone='muted']:not(:hover, :focus-visible, [aria-pressed='true']) { --status-strength: 73%; }
  .cell[data-band='Done'][data-branch-tone='active'] { --status-bg: #2b6b4c; }
  .cell[aria-pressed='true'] {
    box-shadow: inset 0 0 0 2px var(--research-ink), inset 0 0 0 3px currentColor;
    z-index: 1;
  }
  :host([data-dark-theme]) .cell[aria-pressed='true'] {
    box-shadow: inset 0 0 0 3px #fafafa;
  }
  .cell:focus-visible { z-index: 2; outline-offset: 1px; }
  .cell-name { font-weight: 650; overflow-wrap: anywhere; min-width: 0; }
  .cell-marks { display: flex; align-items: center; gap: .2rem; flex: none; }
  .status-symbol, .item-status grampsjs-icon {
    color: var(--status-color, currentColor);
  }
  .review-mark {
    padding-inline: .16em;
    border-radius: .15rem;
    background: var(--research-review);
    color: #382c54;
    font-weight: 800;
  }
  .cell.overview { min-height: 1.5rem; padding-inline: .12rem; font-size: .73rem; line-height: 1.12; }
  .overview-name { display: none; max-inline-size: 100%; text-align: center; }
  .overview-name > span {
    display: none;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .cell.square:has(.overview-name) { flex-direction: column; }
  .cell.square .overview-name { padding-inline: .15rem; font-size: .68rem; line-height: 1.12; }
  @container (min-width: 3.5rem) {
    .overview-name, .overview-name .name-surname { display: block; }
  }
  @container (min-width: 4.9rem) {
    .overview-name .name-surname { display: none; }
    .overview-name .name-short { display: block; }
  }
  @container (min-width: 7.5rem) {
    .overview-name .name-short { display: none; }
    .overview-name .name-full { display: block; }
  }
  .cell.overview .cell-marks { gap: 0; }
  .cell.square {
    aspect-ratio: 1;
    padding: 0;
    font-size: clamp(.4rem, 1.2vw, .85rem);
    line-height: 1;
    container-type: inline-size;
  }
  .cell.square .cell-marks { font-size: min(1em, 75cqi); }
  .cell.square .cell-marks:has(.review-mark) { gap: .1em; font-size: min(1em, 55cqi); }
  .branch-path { display: flex; flex-wrap: wrap; gap: .35rem; align-items: center; margin-bottom: .55rem; }
  .cell.path { font-size: .78rem; }
  .branch-rows { display: grid; grid-template-columns: minmax(0, 1fr); gap: .45rem; }
  .branch-generation .chart-track { gap: 4px; }
  .branch-generation .generation-label { position: sticky; inset-inline-start: 0; }
  .branch-scroll .cell:focus-visible { outline-offset: -2px; }
  .cell.branch {
    flex-direction: column;
    justify-content: space-between;
    align-items: flex-start;
    padding: .35rem;
    text-align: start;
  }
  .cell.branch { min-height: 3.25rem; font-size: .8rem; line-height: 1.2; }
  .cell.branch .cell-marks { justify-content: space-between; width: 100%; }
  .cell.branch .cell-name { margin-block-start: auto; }
  .detail-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    align-items: center;
    gap: .35rem;
    margin-inline-start: auto;
  }
  .detail-actions:empty { display: none; }
  .completion-button[aria-pressed='true'], .done-label {
    background: #21563d;
    color: #f0fbf4;
  }
  .done-label { padding: .2rem .45rem; border-radius: .35rem; }
  [data-band], .item-status {
    --status-bg: color-mix(in srgb, var(--status-tone) var(--status-strength, 82%), var(--research-surface));
    --status-ink: #191d25;
    --status-color: var(--status-ink);
  }
  [data-band='Done'] {
    --status-bg: #21563d;
    --status-ink: #f0fbf4;
    --status-color: var(--status-ink);
  }
  [data-band='Vitals missing'], .item-status[data-state='missing'] { --status-tone: var(--research-missing); }
  [data-band='Needs citation'], .item-status[data-state='recorded'] { --status-tone: var(--research-recorded); }
  [data-band='Vitals cited'], .item-status[data-state='cited'] { --status-tone: var(--research-cited); }
  [data-band='Needs review'], .item-status[data-state='review'] { --status-tone: var(--research-review); }
  [data-band='Unresolved parent'], .item-status[data-state='excluded'], .item-status[data-state='unavailable'] {
    --status-tone: var(--research-unresolved);
  }
  .legend, .checklist { list-style: none; padding: 0; }
  .legend { gap: .35rem; }
  .legend li { padding: .12rem .45rem; background: var(--status-bg, var(--research-tile)); color: var(--status-ink, var(--research-ink)); border-radius: .2rem; font-size: .78rem; }
  .detail {
    margin-top: .75rem;
    padding: .75rem;
    border-radius: .65rem;
    background: var(--research-surface);
  }
  .detail-heading { display: flex; align-items: center; flex-wrap: wrap; gap: .15rem; }
  .detail-heading h2 { margin: 0; font-size: 1.1rem; }
  .detail p { margin: .25rem 0; }
  .detail-summary, .event-evidence { color: var(--md-sys-color-on-surface-variant, #4f5a56); }
  .detail-summary { font-size: .82rem; }
  .checklist { margin: .4rem 0 0; }
  .checklist-item {
    display: grid;
    grid-template-columns: minmax(5.5rem, 7.25rem) minmax(0, 1fr) auto;
    align-items: start;
    gap: .35rem .65rem;
    padding-block: .35rem;
    border-top: 1px solid var(--md-sys-color-outline-variant, #bcc6c0);
    font-size: .85rem;
    line-height: 1.35;
  }
  .event-label, .event-evidence { overflow-wrap: anywhere; }
  .event-subheading {
    color: var(--md-sys-color-on-surface-variant, #4f5a56);
    font-size: .78rem;
  }
  .evidence-list { margin: .1rem 0 0; padding-inline-start: .85rem; }
  .item-status {
    display: inline-flex;
    align-items: center;
    gap: .2rem;
    border-radius: .25rem;
    padding: .1rem .3rem;
    background: var(--status-bg, var(--research-tile));
    color: var(--status-ink, var(--research-ink));
    font-size: .75rem;
  }
  .item-status grampsjs-icon { width: .95rem; height: .95rem; flex: none; }
  @media (max-width: 520px) {
    .checklist-item { grid-template-columns: minmax(0, 1fr) auto; gap: .15rem .5rem; }
    .event-evidence { grid-column: 1 / -1; grid-row: 2; }
    .item-status { grid-column: 2; grid-row: 1; }
  }
  .record-link {
    display: inline-grid;
    place-items: center;
    vertical-align: middle;
    width: 28px;
    height: 26px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--md-sys-color-primary, #155f4b);
  }
  .record-link:hover {
    background: color-mix(in srgb, currentColor 12%, transparent);
  }
  .record-link grampsjs-icon { width: 16px; height: 16px; }
`;var m2="Progress Tracking",v1="research-progress-overview",F2="/plugin/research-progress/overview",n2=5,v2=Array.from({length:15},(r,C)=>C+1),l1=7,j=8,X="Beyond known parents",p2={missing:"Parent not recorded",unavailable:"Details unavailable",review:"Parent link needs review"},R2={missing:{label:"Missing",icon:X1},recorded:{label:"Needs citation",icon:H2},cited:{label:"Cited",icon:q1},unavailable:{label:"Details unavailable",icon:J1},review:{label:"Needs review",icon:_1},excluded:{label:"Does not apply",icon:C2}},x1={Done:"\u2713","Vitals missing":"","Needs citation":"","Vitals cited":"","Needs review":"!","Unresolved parent":"?"},D2={person:U1,family:Q1,event:K1,citation:z1};function S1(r){return(r.primary_name?.surname_list??[]).map(H=>[H.prefix,H.surname,H.connector].filter(Boolean).join(" ").trim()).filter(Boolean).join(" ")||r.profile?.name_surname?.trim()||""}function l2(r){return(r.primary_name?.first_name||r.profile?.name_given)?.split(",").map(H=>H.trim()).filter(Boolean).join(" ")||""}function k(r){let{primary_name:C,profile:H}=r,V=l2(r),L=S1(r),M=C?.suffix?.trim()||H?.name_suffix?.trim();return[V,L,M].filter(Boolean).join(" ")||H?.name_display||r.gramps_id||"Unnamed person"}function G(r){return S1(r)||r.gramps_id}function E2(r){if(!r)return"Search for a person";let C=k(r),H=r.profile?.birth?.date?.match(/\b\d{4}\b/g)??[],V=[...new Set(H)].join("\u2013");return V?`${C} (${V})`:C}function U(){let r=new URL(window.location.href);return r.pathname.replace(/\/$/,"")===F2?r:null}function $2(r){let C=r.searchParams,H=Number(C.get("generations")),V=C.get("line"),L=C.get("selected");return{rootId:C.get("root")||"",depth:v2.includes(H)?H:n2,branchKey:V==="all"||/^[01]{1,2}$/.test(V)?V:"",selectedKey:/^[01]{0,15}$/.test(L)?L:null,rangeKey:C.get("range")||"",rangePage:Number(C.get("rangePage"))||1}}function N2(r){let C=r.items.find(V=>V.state==="missing")??r.items.find(V=>V.state==="recorded")??r.items.find(V=>V.review||V.missingPlace||V.proxy||["review","unavailable"].includes(V.state));if(!C)return"";let H=C.label.toLowerCase();return C.state==="missing"?`Look for a ${H} record.`:C.state==="recorded"?C.event?.citation_list?.length?`Attach media to a citation for ${H}.`:`Find or attach a citation with media for ${H}.`:C.review?`Review the differing ${H} entries.`:C.missingPlace?`Find the place for the ${H} event.`:C.state==="review"&&C.reason?C.reason:`Review the available ${H} evidence.`}var Z1=class extends f{static styles=d2;static properties={appState:{attribute:!1},active:{type:Boolean},rootId:{state:!0},rootPerson:{state:!0},depth:{state:!0},result:{state:!0},loading:{state:!0},problem:{state:!0},branchKey:{state:!0},rangeKey:{state:!0},rangePage:{state:!0},selected:{state:!0},evidence:{state:!0},spouses:{state:!0},evidenceProblem:{state:!0},completionWrite:{state:!0},completionProblem:{state:!0}};constructor(){super(),this.rootId="",this.depth=n2,this.branchKey="",this.rangeKey="",this.rangePage=1,this.themeObserver=new MutationObserver(()=>this.syncTheme()),this.restoreHistory=()=>{this.active&&U()&&this.restoreView()},this.refresh=C=>{C.detail?.researchProgress!==this&&this.active&&U()&&this.restoreView({reload:!0})}}syncTheme(){this.toggleAttribute("data-dark-theme",document.documentElement.dataset.theme==="dark")}connectedCallback(){super.connectedCallback(),this.syncTheme(),this.themeObserver.observe(document.documentElement,{attributes:!0,attributeFilter:["data-theme"]}),window.addEventListener("db:changed",this.refresh),window.addEventListener("popstate",this.restoreHistory)}disconnectedCallback(){super.disconnectedCallback(),this.themeObserver.disconnect(),window.removeEventListener("db:changed",this.refresh),window.removeEventListener("popstate",this.restoreHistory),this.hidePersonPreview(),this.result=void 0,this.request=void 0,this.loading=!1,this.selected=void 0,this.evidence=void 0,this.spouses=void 0}updated(C){let H=C.get("appState"),V=H?.dbInfo?.database?.id!==this.appState?.dbInfo?.database?.id,L=H?.permissions?.canViewPrivate!==this.appState?.permissions?.canViewPrivate,M=!this.rootId&&!!this.appState?.settings?.homePerson;this.active||this.hidePersonPreview(),C.has("appState")&&(V||L)&&(this.hidePersonPreview(),this.result=void 0,this.request=void 0,this.loading=!1,this.selected=void 0,this.evidence=void 0,this.spouses=void 0,this.problem="",this.branchKey="",this.rootId="",this.rootPerson=void 0,this.renderRoot.querySelector("grampsjs-form-select-object")?.reset()),this.active&&this.appState?.apiGet&&(C.has("active")||C.has("appState")&&(V||L||M||!H?.apiGet))&&this.restoreView()}writeView({rootId:C=this.rootId,depth:H=this.depth,branchKey:V=this.branchKey,selectedKey:L=this.selected?.key,rangeKey:M=this.rangeKey,rangePage:e=this.rangePage}={},{replace:i=!1}={}){let t=U();if(!t||!this.active)return;let A=t.href;for(let[a,d]of[["root",C||null],["generations",H],["line",V||null],["selected",L],["range",M||null],["rangePage",M&&e>1?e:null]])d==null?t.searchParams.delete(a):t.searchParams.set(a,d);if(t.href!==A){let{history:a}=window;i?a.replaceState(a.state,"",t):a.pushState(a.state,"",t)}}async restoreView({reload:C=!1}={}){let H=U();if(!H||!this.active||!this.appState?.apiGet)return;let V=$2(H),L=V.rootId||this.appState.settings?.homePerson;if(!L){this.depth=V.depth;return}if((C||!this.result||this.rootId!==L||this.depth!==V.depth)&&(this.rootId=L,this.depth=V.depth,this.rootPerson?.gramps_id!==L&&(this.rootPerson=void 0),!await this.load()||!U()||window.location.href!==H.href||!this.active))return;let{rows:M}=this.result,e=V.depth>l1,i=e?"all":M[Math.min(2,M.length-1)].find(x=>x.person)?.key??"",t=V.branchKey==="all"?e:V.branchKey&&M[V.branchKey.length]?.some(x=>x.key===V.branchKey&&x.person);this.branchKey=t?V.branchKey:i;let A=e&&/^(\d{1,2}):(\d{1,5})$/.exec(V.rangeKey),a=A&&M[Number(A[1])],d=a&&this.summarize(a,Number(A[1])),n=d&&d.segments.find(x=>x.start===Number(A[2]));this.rangeKey=n?.size>1&&n.members.length?`${d.generation}:${n.start}`:"",this.rangePage=this.rangeKey&&Number.isInteger(V.rangePage)?Math.max(1,Math.min(V.rangePage,Math.ceil(n.members.length/j))):1;let l=V.selectedKey==null?void 0:M[V.selectedKey.length]?.find(x=>x.key===V.selectedKey);l!==this.selected&&(l?this.select(l,{writeHistory:!1}):(this.selected=void 0,this.evidence=void 0,this.spouses=void 0)),this.writeView({},{replace:!0})}async load(){this.hidePersonPreview();let C=Symbol();this.request=C,this.loading=!0,this.problem="",this.selected=void 0,this.evidence=void 0,this.spouses=void 0,this.branchKey="",this.result=void 0;try{let H=this.appState.apiGet,V=await M2(L=>{if(this.request!==C)throw new Error("The chart request was replaced.");return H(L)},this.rootId,this.depth);return this.request!==C?!1:(this.result=V,this.rootPerson=V?.root,V||(this.problem="The selected person is unavailable."),!!V)}catch{return this.request===C&&(this.problem="The chart could not load. Try refreshing."),!1}finally{this.request===C&&(this.loading=!1)}}chooseRoot(C){C.stopPropagation(),this.setRoot(C.detail.objects[0]?.object)}setRoot(C){C?.gramps_id&&(this.rootPerson=C,this.writeView({rootId:C.gramps_id,branchKey:"",selectedKey:null,rangeKey:"",rangePage:1}),this.restoreView())}selectOverview(C){let{rows:H}=this.result,V=Math.min(2,H.length-1),L=C.key.slice(0,V);if(L){let M=H[V].filter(t=>t.person&&t.key.startsWith(L)),i=C.person&&M.find(t=>G(t.person).toLowerCase()===G(C.person).toLowerCase())||M.find(t=>t.key===this.branchKey)||M[0];i?this.branchKey=i.key:C.person&&L.length<V&&(this.branchKey=L)}this.select(C)}async select(C,{writeHistory:H=!0}={}){if(this.selected=C,H&&this.writeView(),this.completionProblem=void 0,this.evidence=void 0,this.spouses=void 0,this.evidenceProblem=!1,!C.person)return;let{items:V}=this.result.checklists.get(C.person.handle),[L,M]=await Promise.allSettled([r2(this.appState.apiGet,V,this.result.citations),e2(this.appState.apiGet,V)]);this.selected===C&&(L.status==="fulfilled"?this.evidence=L.value:this.evidenceProblem=!0,M.status==="fulfilled"&&(this.spouses=M.value))}async toggleDone(C){let H=this.appState;if(this.completionWrite||!this.canMarkDone)return;let V=H.dbInfo?.database?.id,L=Symbol();this.completionWrite=L,this.completionProblem=void 0;try{let M=await o2(H,C.handle,!h(C));if(V!==this.appState?.dbInfo?.database?.id)return;for(let e of this.result?.rows.flat()??[])e.person?.handle===C.handle&&(e.person.attribute_list=M);window.dispatchEvent(new CustomEvent("db:changed",{detail:{researchProgress:this}}))}catch{V===this.appState?.dbInfo?.database?.id&&(this.completionProblem={handle:C.handle})}finally{this.completionWrite===L&&(this.completionWrite=void 0)}}get canMarkDone(){return this.appState?.permissions?.canEdit&&this.appState.permissions.canViewPrivate&&this.appState.apiPut}showPersonPreview(C,H){window.matchMedia("(hover: none)").matches||(this.previewAnchor=C,window.dispatchEvent(new CustomEvent("object:preview-show",{detail:{objectType:"person",grampsId:H,anchorRect:C.getBoundingClientRect(),chart:!0}})))}hidePersonPreview(C=this.previewAnchor){!C||C!==this.previewAnchor||(this.previewAnchor=void 0,window.dispatchEvent(new CustomEvent("object:preview-hide")))}link(C,H,V){return H?.gramps_id?m`
      <button type="button" class="record-link" aria-label=${V} title=${V}
        @click=${()=>this.dispatchEvent(new CustomEvent("nav",{detail:{path:`${C}/${encodeURIComponent(H.gramps_id)}`},bubbles:!0,composed:!0}))}>
        <grampsjs-icon .path=${D2[C]} color="currentColor" aria-hidden="true"></grampsjs-icon>
      </button>
    `:p}render(){return this.active?m`
      <main>
        <h1>${m2}</h1>
        <div class="chart-toolbar">
          <form @submit=${C=>{C.preventDefault(),this.restoreView({reload:!0})}}>
            <div class="root-picker">
              <span id="root-person-label">Root person</span>
              <button type="button" class="root-control" aria-labelledby="root-person-label root-person-value"
                aria-haspopup="dialog" ?disabled=${!this.appState?.apiGet}
                @click=${()=>this.renderRoot.querySelector("grampsjs-form-select-object")?.open()}>
                <span id="root-person-value">${E2(this.rootPerson)}</span>
                <grampsjs-icon .path=${Y1} color="currentColor" aria-hidden="true"></grampsjs-icon>
              </button>
              <grampsjs-form-select-object objectType="person" hideButton .appState=${this.appState}
                @select-object:changed=${this.chooseRoot}></grampsjs-form-select-object>
            </div>
            <label>Generations <select @change=${C=>{let H=Number(C.target.value);this.writeView({depth:H,branchKey:"",selectedKey:null,rangeKey:"",rangePage:1}),this.restoreView()}}>
              ${v2.map(C=>m`<option .value=${String(C)} ?selected=${this.depth===C}>${C}</option>`)}
            </select></label>
            <button type="submit" ?disabled=${this.loading||!this.rootId}>${this.result?"Refresh chart":"Load chart"}</button>
          </form>
          ${this.result?this.renderLegend(this.depth>l1):p}
        </div>
        ${this.loading?m`<p role="status">Loading ancestors…</p>`:p}
        ${this.problem?m`<p role="alert">${this.problem}</p>`:p}
        ${this.result?this.renderChart():p}
        ${this.selected?this.renderSelection():p}
      </main>
    `:p}renderChart(){let{rows:C,checklists:H}=this.result,V=C.length-1,L=C.slice(1).flat().filter(o=>o.person),M=new Map(L.map(o=>[o.person.handle,o.person])),e=[...M.keys()].filter(o=>{let v=H.get(o);return v.band==="Vitals cited"&&!v.needsReview}).length,i=[...M.values()].filter(h).length,t=m`
      <div class="counts">
        <span><strong>${L.length.toLocaleString()} / ${(2**(V+1)-2).toLocaleString()}</strong> ancestor positions identified</span>
        <span><strong>${e.toLocaleString()} / ${M.size.toLocaleString()}</strong> ancestors with cited vitals and no review flags</span>
        ${i?m`<span><strong>${i.toLocaleString()}</strong> marked done</span>`:p}
      </div>`;if(V>l1)return m`${t}${this.renderDeepOverview(C)}`;let A=Math.min(V,2),a=V>5,d=2**V*(a?3:8)+44,n=C[A].filter(o=>o.person),l=this.branchKey||n[0]?.key||"",x=C.slice(l.length).map(o=>o.filter(v=>v.key.startsWith(l)));return m`
      ${t}
      <section class="pedigree-panel" aria-label="Pedigree overview">
        <div class="chart-scroll" role="region" aria-label="Ancestor chart" tabindex="0"
          @scroll=${()=>this.hidePersonPreview()}>
          <div class="chart" ?data-dense=${a} style=${`min-width: ${d}px`}>
            ${n.length?m`<div class="chart-row" style="grid-row:1">
              <span class="generation-label">Line</span>
              <div class="chart-track" style=${`--columns:${2**A}`}>
                ${n.map(o=>m`
                  <button type="button" class="branch-button" style=${`grid-column:${this.column(o.key)}`}
                    aria-pressed=${o.key===l} title=${k(o.person)}
                    @click=${()=>{this.hidePersonPreview(),this.branchKey=o.key,this.select(o)}}>${G(o.person)}</button>
                `)}
              </div>
            </div>`:p}
            ${C.map((o,v)=>m`<div class="chart-row"
              style=${`grid-row:${V-v+(n.length?2:1)}`}>
              <span class="generation-label">${v?`Gen. ${v}`:"Root"}</span>
              <div class="chart-track" style=${`--columns:${2**v}`}>
                ${o.map(Z=>this.cell(Z,v===V?"square":"overview",{column:this.column(Z.key),branchTone:l&&v>=A?Z.key.startsWith(l)?"active":"muted":p}))}
              </div>
            </div>`)}
          </div>
        </div>
      </section>
      ${this.renderBranch(C,l,x)}
    `}band(C){return C.person?h(C.person)?"Done":this.result.checklists.get(C.person.handle).band:"Unresolved parent"}summarize(C,H){return a2(C,H,this.branchKey,V=>this.band(V))}chooseLine(C){this.writeView({branchKey:C,selectedKey:null,rangeKey:"",rangePage:1}),this.restoreView()}chooseSegment(C,H){H.size===1?(this.rangeKey="",this.rangePage=1,this.select(H.members[0])):(this.writeView({rangeKey:`${C}:${H.start}`,selectedKey:null,rangePage:1}),this.restoreView())}renderDeepOverview(C){let H=C[2].filter(M=>M.person),V=C.map((M,e)=>this.summarize(M,e)).reverse(),L;return m`
      <section class="pedigree-panel" aria-label="Pedigree overview">
        <div class="deep-lines" aria-label="Filter pedigree by line">
          <button type="button" class="branch-button" aria-pressed=${this.branchKey==="all"}
            @click=${()=>this.chooseLine("all")}>Whole tree</button>
          ${H.map(M=>m`
            <button type="button" class="branch-button" aria-pressed=${this.branchKey===M.key}
              title=${k(M.person)} @click=${()=>this.chooseLine(M.key)}>${G(M.person)}</button>
          `)}
        </div>
        <div class="deep-chart">
          ${V.map(({generation:M,positions:e,identified:i,segments:t})=>m`
            <div class="deep-row">
              <span class="generation-label">${M?`Gen. ${M}`:"Root"}</span>
              <div class="chart-track" style=${`--columns:${t.length}`}>
                ${t.map(A=>{let a=`${M}:${A.start}`,d=A.size===1,n=A.members[0],l=d?n&&this.selected===n:this.rangeKey===a;l&&!d&&(L={generation:M,segment:A});let x=this.segmentDescription(A);return A.members.length?m`
                    <button type="button" class="deep-segment" aria-pressed=${!!l}
                      aria-label=${`Gen. ${M}. ${x}`} title=${x}
                      @click=${()=>this.chooseSegment(M,A)}>
                      ${Object.keys(x1).map(o=>A.counts.get(o)?m`
                        <span data-band=${o} style=${`flex-grow:${A.counts.get(o)}`}></span>
                      `:p)}
                      ${A.size>A.members.length?m`
                        <span data-band=${X} style=${`flex-grow:${A.size-A.members.length}`}></span>
                      `:p}
                    </button>`:m`<span class="deep-segment" data-band=${X}></span>`})}
              </div>
              <span class="deep-count" aria-label=${`${i} of ${e} positions identified`}>
                ${i.toLocaleString()} / ${e.toLocaleString()}
              </span>
            </div>
          `)}
        </div>
      </section>
      ${L?this.renderRange(L):p}
    `}segmentDescription({start:C,size:H,members:V,counts:L}){if(H===1){let e=V[0];return e?.person?`${k(e.person)} \xB7 ${this.band(e)}`:"Unresolved parent"}let M=V.length-(L.get("Unresolved parent")??0);return`Positions ${(C+1).toLocaleString()}\u2013${(C+H).toLocaleString()} \xB7 ${M} identified`}renderRange({generation:C,segment:H}){let V=H.counts.get("Unresolved parent")??0,L=Math.ceil(H.members.length/j),M=(this.rangePage-1)*j,e=i=>{this.writeView({rangePage:i}),this.restoreView()};return m`
      <section class="pedigree-panel range-detail" aria-labelledby="range-heading">
        <h2 id="range-heading">Generation ${C}</h2>
        <p class="range-summary">${this.segmentDescription(H)} · ${V} unresolved
          · ${H.size-H.members.length} beyond known parents</p>
        <div class="range-members">
          ${H.members.slice(M,M+j).map(i=>this.cell(i,"branch"))}
        </div>
        ${L>1?m`
          <div class="range-pages">
            <button type="button" class="branch-button" ?disabled=${this.rangePage===1}
              @click=${()=>e(this.rangePage-1)}>Previous</button>
            <span>Page ${this.rangePage} of ${L}</span>
            <button type="button" class="branch-button" ?disabled=${this.rangePage===L}
              @click=${()=>e(this.rangePage+1)}>Next</button>
          </div>`:p}
      </section>
    `}column(C){return(parseInt(C,2)||0)+1}renderLegend(C){return m`
      <ul class="legend" aria-label="Status legend">
        ${Object.entries(x1).map(([H,V])=>m`<li data-band=${H}>
            ${V?m`<span class="status-symbol" aria-hidden="true">${V}</span> `:p}${H}
          </li>`)}
        ${C?m`<li data-band=${X}>${X}</li>`:p}
      </ul>
    `}renderBranch(C,H,V){let L=C.slice(0,H.length+1).map((i,t)=>i.find(A=>A.key===H.slice(0,t))),M=L.at(-1),e=2**(V.length-1);return m`
      <section class="pedigree-panel branch" aria-labelledby="branch-heading">
        <h2 id="branch-heading">${H?`${G(M.person)} line`:"Family line"}</h2>
        <nav class="branch-path" aria-label="Path from root">
          ${L.map((i,t)=>m`
            ${t?m`<span aria-hidden="true">›</span>`:p}
            ${this.cell(i,"path")}
          `)}
        </nav>
        <div class="branch-scroll" role="region" aria-label="Branch generations" tabindex="0"
          @scroll=${()=>this.hidePersonPreview()}>
          <div class="branch-rows" style=${`--columns:${e};min-width:${e*74}px`}>
            ${V.slice(1).map((i,t)=>{let A=e/2**(t+1);return m`
                <div class="branch-generation">
                  <span class="generation-label">Gen. ${H.length+t+1}</span>
                  <div class="chart-track">
                    ${i.map(a=>this.cell(a,"branch",{column:(this.column(a.key.slice(H.length))-1)*A+1,span:A}))}
                  </div>
                </div>
              `})}
          </div>
        </div>
      </section>
    `}cell(C,H,{column:V,span:L=1,branchTone:M}={}){let e=this.result.checklists.get(C.person?.handle),i=C.person?k(C.person):C.reason||p2[C.state],t=h(C.person),A=e?[t&&"Done",e.band,e.needsReview&&e.band!=="Needs review"&&"Needs review"].filter(Boolean).join(" \xB7 "):C.child?`For ${k(C.child)}`:"",a=this.band(C),d=C.person?.gramps_id,n=d&&customElements.get("grampsjs-object-preview"),l=e?.needsReview&&a!=="Needs review"&&(H!=="square"||!t),x=x1[a],o=H==="overview"||H==="square",v=o&&C.person?S1(C.person)||i:"",Z=v?l2(C.person):"",u=Z&&v!==i?`${[...Z][0]}. ${v}`:v;return m`<button type="button" class="cell ${H}" data-band=${a}
        aria-label=${`${i}. ${A}`} title=${n?p:`${i} \xB7 ${A}`}
        aria-pressed=${this.selected===C} data-branch-tone=${M??p}
        style=${V?`grid-column:${V} / span ${L}`:p}
        @mouseenter=${n?s=>this.showPersonPreview(s.currentTarget,d):p}
        @mouseleave=${n?s=>this.hidePersonPreview(s.currentTarget):p}
        @click=${()=>o?this.selectOverview(C):this.select(C)}>
      ${x||l?m`
        <span class="cell-marks" aria-hidden="true">
          ${x?m`<span class="status-symbol">${x}</span>`:p}
          ${l?m`<span class="review-mark">!</span>`:p}
        </span>`:p}
      ${o?v?m`
          <span class="cell-name overview-name" aria-hidden="true">
            <span class="name-surname">${v}</span>
            <span class="name-short">${u}</span>
            <span class="name-full">${i}</span>
          </span>`:p:m`<span class="cell-name">${i}</span>`}
    </button>`}renderSelection(){let{person:C,child:H,family:V,key:L,state:M,reason:e}=this.selected;if(!C)return m`
      <section class="detail" aria-label="Parent link">
        <h2>${p2[M]}</h2>
        <p>${e||(M==="missing"?"Look for a record that names this parent.":"Review the available parent-family records.")}</p>
        ${this.link("person",H,"Open child in Gramps")}
        ${this.link("family",V,"Open family in Gramps")}
      </section>`;let i=this.result.checklists.get(C.handle),t=N2(i);return m`
      <section class="detail" aria-label="Vital record checklist">
        <div class="detail-heading">
          <h2>${k(C)}</h2>
          ${this.link("person",C,"Open person in Gramps")}
          <div class="detail-actions">
            ${L&&C.gramps_id&&C.gramps_id!==this.rootId?m`<button type="button" class="detail-action" @click=${()=>this.setRoot(C)}>Set as root</button>`:p}
            ${this.canMarkDone?m`
              <button type="button" class="detail-action completion-button" aria-pressed=${h(C)}
                ?disabled=${this.completionWrite} @click=${()=>this.toggleDone(C)}>
                ${h(C)?"\u2713 Done \xB7 Reopen":"Mark as done"}
              </button>
            `:h(C)?m`<span class="done-label">✓ Done</span>`:p}
          </div>
        </div>
        ${this.completionProblem?.handle===C.handle?m`<p role="alert">The research status could not be saved. Try again.</p>`:p}
        <p class="detail-summary">
          ${i.cited} of ${i.applicable} assessed vital events cited
          ${i.excluded?m`<span> · ${i.excluded} excluded</span>`:p}
        </p>
        ${t?m`<p><strong>Next step</strong> ${t}</p>`:p}
        ${this.evidenceProblem?m`<p role="alert">Citation details could not load.</p>`:p}
        <ul class="checklist">${i.items.map(A=>this.renderItem(A))}</ul>
      </section>
    `}renderEvent(C,H){let V=C.profile?.date||C.date?.text,L=C.profile?.place_name;return m`
      ${V||"Date not recorded"} · ${L||(C.place?"Place details unavailable":m`<strong>Place not recorded</strong>`)}
      ${this.link("event",C,H)}
    `}renderItem({label:C,event:H,state:V,family:L,spouseHandle:M,review:e,proxy:i,reason:t,alternatives:A}){let a=R2[V],d=this.spouses?.get(M);return m`
      <li class="checklist-item">
        <div class="event-label">
          <strong>${C}</strong>
          ${this.link("family",L,"Open family in Gramps")}
          ${d?m`<div class="event-subheading">${k(d)}</div>`:p}
        </div>
        <div class="event-evidence">
          ${H?m`<div>${this.renderEvent(H,"Open event in Gramps")}</div>`:p}
          ${t?m`<div>${t}</div>`:p}
          ${i?m`<div>${H.type} used as a proxy</div>`:p}
          ${e?m`<div>Differing entries need review</div>`:p}
          ${A?.length?m`
            <ul class="evidence-list" aria-label="Alternate events">${A.map(n=>m`
              <li>${this.renderEvent(n,"Open alternate event in Gramps")}</li>
            `)}</ul>
          `:p}
          ${H?.citation_list?.length?m`
            <ul class="evidence-list" aria-label="Citations">${H.citation_list.map(n=>{let l=this.evidence?.citations.get(n),x=this.evidence?.sources.get(l?.source_handle);return m`<li>
                ${l?m`${x?.title||"Source details unavailable"}${l.page?m` · ${l.page}`:p}
                  ${l.media_list?.length?m` · ${l.media_list.length} media`:p}
                  ${this.link("citation",l,"Open citation")}`:this.evidence||this.evidenceProblem?"Citation details unavailable":"Loading citation\u2026"}
              </li>`})}</ul>
          `:p}
        </div>
        <span class="item-status" data-state=${V}>
          <grampsjs-icon .path=${a.icon} color="currentColor" aria-hidden="true"></grampsjs-icon>
          ${a.label}
        </span>
      </li>
    `}};async function l5(r){await r.ready(),customElements.get(v1)||customElements.define(v1,Z1),r.registerView({name:"overview",tag:v1,title:m2,icon:j1})}export{l5 as register};
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
lit-html/lit-html.js:
lit-element/lit-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
