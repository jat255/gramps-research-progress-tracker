var C1=globalThis,H1=C1.ShadowRoot&&(C1.ShadyCSS===void 0||C1.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,u1=Symbol(),a2=new WeakMap,U=class{constructor(C,H,V){if(this._$cssResult$=!0,V!==u1)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=C,this.t=H}get styleSheet(){let C=this.o,H=this.t;if(H1&&C===void 0){let V=H!==void 0&&H.length===1;V&&(C=a2.get(H)),C===void 0&&((this.o=C=new CSSStyleSheet).replaceSync(this.cssText),V&&a2.set(H,C))}return C}toString(){return this.cssText}},o2=r=>new U(typeof r=="string"?r:r+"",void 0,u1),S1=(r,...C)=>{let H=r.length===1?r[0]:C.reduce((V,L,M)=>V+(e=>{if(e._$cssResult$===!0)return e.cssText;if(typeof e=="number")return e;throw Error("Value passed to 'css' function must be a 'css' function result: "+e+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(L)+r[M+1],r[0]);return new U(H,r,u1)},A2=(r,C)=>{if(H1)r.adoptedStyleSheets=C.map(H=>H instanceof CSSStyleSheet?H:H.styleSheet);else for(let H of C){let V=document.createElement("style"),L=C1.litNonce;L!==void 0&&V.setAttribute("nonce",L),V.textContent=H.cssText,r.appendChild(V)}},h1=H1?r=>r:r=>r instanceof CSSStyleSheet?(C=>{let H="";for(let V of C.cssRules)H+=V.cssText;return o2(H)})(r):r;var{is:P5,defineProperty:B5,getOwnPropertyDescriptor:T5,getOwnPropertyNames:R5,getOwnPropertySymbols:F5,getPrototypeOf:$5}=Object,V1=globalThis,d2=V1.trustedTypes,D5=d2?d2.emptyScript:"",E5=V1.reactiveElementPolyfillSupport,G=(r,C)=>r,O1={toAttribute(r,C){switch(C){case Boolean:r=r?D5:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,C){let H=r;switch(C){case Boolean:H=r!==null;break;case Number:H=r===null?null:Number(r);break;case Object:case Array:try{H=JSON.parse(r)}catch{H=null}}return H}},p2=(r,C)=>!P5(r,C),n2={attribute:!0,type:String,converter:O1,reflect:!1,useDefault:!1,hasChanged:p2};Symbol.metadata??=Symbol("metadata"),V1.litPropertyMetadata??=new WeakMap;var f=class extends HTMLElement{static addInitializer(C){this._$Ei(),(this.l??=[]).push(C)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(C,H=n2){if(H.state&&(H.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(C)&&((H=Object.create(H)).wrapped=!0),this.elementProperties.set(C,H),!H.noAccessor){let V=Symbol(),L=this.getPropertyDescriptor(C,V,H);L!==void 0&&B5(this.prototype,C,L)}}static getPropertyDescriptor(C,H,V){let{get:L,set:M}=T5(this.prototype,C)??{get(){return this[H]},set(e){this[H]=e}};return{get:L,set(e){let t=L?.call(this);M?.call(this,e),this.requestUpdate(C,t,V)},configurable:!0,enumerable:!0}}static getPropertyOptions(C){return this.elementProperties.get(C)??n2}static _$Ei(){if(this.hasOwnProperty(G("elementProperties")))return;let C=$5(this);C.finalize(),C.l!==void 0&&(this.l=[...C.l]),this.elementProperties=new Map(C.elementProperties)}static finalize(){if(this.hasOwnProperty(G("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(G("properties"))){let H=this.properties,V=[...R5(H),...F5(H)];for(let L of V)this.createProperty(L,H[L])}let C=this[Symbol.metadata];if(C!==null){let H=litPropertyMetadata.get(C);if(H!==void 0)for(let[V,L]of H)this.elementProperties.set(V,L)}this._$Eh=new Map;for(let[H,V]of this.elementProperties){let L=this._$Eu(H,V);L!==void 0&&this._$Eh.set(L,H)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(C){let H=[];if(Array.isArray(C)){let V=new Set(C.flat(1/0).reverse());for(let L of V)H.unshift(h1(L))}else C!==void 0&&H.push(h1(C));return H}static _$Eu(C,H){let V=H.attribute;return V===!1?void 0:typeof V=="string"?V:typeof C=="string"?C.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(C=>this.enableUpdating=C),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(C=>C(this))}addController(C){(this._$EO??=new Set).add(C),this.renderRoot!==void 0&&this.isConnected&&C.hostConnected?.()}removeController(C){this._$EO?.delete(C)}_$E_(){let C=new Map,H=this.constructor.elementProperties;for(let V of H.keys())this.hasOwnProperty(V)&&(C.set(V,this[V]),delete this[V]);C.size>0&&(this._$Ep=C)}createRenderRoot(){let C=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return A2(C,this.constructor.elementStyles),C}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(C=>C.hostConnected?.())}enableUpdating(C){}disconnectedCallback(){this._$EO?.forEach(C=>C.hostDisconnected?.())}attributeChangedCallback(C,H,V){this._$AK(C,V)}_$ET(C,H){let V=this.constructor.elementProperties.get(C),L=this.constructor._$Eu(C,V);if(L!==void 0&&V.reflect===!0){let M=(V.converter?.toAttribute!==void 0?V.converter:O1).toAttribute(H,V.type);this._$Em=C,M==null?this.removeAttribute(L):this.setAttribute(L,M),this._$Em=null}}_$AK(C,H){let V=this.constructor,L=V._$Eh.get(C);if(L!==void 0&&this._$Em!==L){let M=V.getPropertyOptions(L),e=typeof M.converter=="function"?{fromAttribute:M.converter}:M.converter?.fromAttribute!==void 0?M.converter:O1;this._$Em=L;let t=e.fromAttribute(H,M.type);this[L]=t??this._$Ej?.get(L)??t,this._$Em=null}}requestUpdate(C,H,V,L=!1,M){if(C!==void 0){let e=this.constructor;if(L===!1&&(M=this[C]),V??=e.getPropertyOptions(C),!((V.hasChanged??p2)(M,H)||V.useDefault&&V.reflect&&M===this._$Ej?.get(C)&&!this.hasAttribute(e._$Eu(C,V))))return;this.C(C,H,V)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(C,H,{useDefault:V,reflect:L,wrapped:M},e){V&&!(this._$Ej??=new Map).has(C)&&(this._$Ej.set(C,e??H??this[C]),M!==!0||e!==void 0)||(this._$AL.has(C)||(this.hasUpdated||V||(H=void 0),this._$AL.set(C,H)),L===!0&&this._$Em!==C&&(this._$Eq??=new Set).add(C))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(H){Promise.reject(H)}let C=this.scheduleUpdate();return C!=null&&await C,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[L,M]of this._$Ep)this[L]=M;this._$Ep=void 0}let V=this.constructor.elementProperties;if(V.size>0)for(let[L,M]of V){let{wrapped:e}=M,t=this[L];e!==!0||this._$AL.has(L)||t===void 0||this.C(L,void 0,M,t)}}let C=!1,H=this._$AL;try{C=this.shouldUpdate(H),C?(this.willUpdate(H),this._$EO?.forEach(V=>V.hostUpdate?.()),this.update(H)):this._$EM()}catch(V){throw C=!1,this._$EM(),V}C&&this._$AE(H)}willUpdate(C){}_$AE(C){this._$EO?.forEach(H=>H.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(C)),this.updated(C)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(C){return!0}update(C){this._$Eq&&=this._$Eq.forEach(H=>this._$ET(H,this[H])),this._$EM()}updated(C){}firstUpdated(C){}};f.elementStyles=[],f.shadowRootOptions={mode:"open"},f[G("elementProperties")]=new Map,f[G("finalized")]=new Map,E5?.({ReactiveElement:f}),(V1.reactiveElementVersions??=[]).push("2.1.2");var f1=globalThis,m2=r=>r,L1=f1.trustedTypes,l2=L1?L1.createPolicy("lit-html",{createHTML:r=>r}):void 0,k1="$lit$",k=`lit$${Math.random().toFixed(9).slice(2)}$`,w1="?"+k,N5=`<${w1}>`,$=document,z=()=>$.createComment(""),K=r=>r===null||typeof r!="object"&&typeof r!="function",b1=Array.isArray,u2=r=>b1(r)||typeof r?.[Symbol.iterator]=="function",g1=`[ 	
\f\r]`,Q=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,v2=/-->/g,x2=/>/g,R=RegExp(`>|${g1}(?:([^\\s"'>=/]+)(${g1}*=${g1}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),s2=/'/g,Z2=/"/g,S2=/^(?:script|style|textarea|title)$/i,y1=r=>(C,...H)=>({_$litType$:r,strings:C,values:H}),n=y1(1),a3=y1(2),o3=y1(3),w=Symbol.for("lit-noChange"),m=Symbol.for("lit-nothing"),c2=new WeakMap,F=$.createTreeWalker($,129);function h2(r,C){if(!b1(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return l2!==void 0?l2.createHTML(C):C}var O2=(r,C)=>{let H=r.length-1,V=[],L,M=C===2?"<svg>":C===3?"<math>":"",e=Q;for(let t=0;t<H;t++){let i=r[t],a,A,o=-1,p=0;for(;p<i.length&&(e.lastIndex=p,A=e.exec(i),A!==null);)p=e.lastIndex,e===Q?A[1]==="!--"?e=v2:A[1]!==void 0?e=x2:A[2]!==void 0?(S2.test(A[2])&&(L=RegExp("</"+A[2],"g")),e=R):A[3]!==void 0&&(e=R):e===R?A[0]===">"?(e=L??Q,o=-1):A[1]===void 0?o=-2:(o=e.lastIndex-A[2].length,a=A[1],e=A[3]===void 0?R:A[3]==='"'?Z2:s2):e===Z2||e===s2?e=R:e===v2||e===x2?e=Q:(e=R,L=void 0);let l=e===R&&r[t+1].startsWith("/>")?" ":"";M+=e===Q?i+N5:o>=0?(V.push(a),i.slice(0,o)+k1+i.slice(o)+k+l):i+k+(o===-2?t:l)}return[h2(r,M+(r[H]||"<?>")+(C===2?"</svg>":C===3?"</math>":"")),V]},j=class r{constructor({strings:C,_$litType$:H},V){let L;this.parts=[];let M=0,e=0,t=C.length-1,i=this.parts,[a,A]=O2(C,H);if(this.el=r.createElement(a,V),F.currentNode=this.el.content,H===2||H===3){let o=this.el.content.firstChild;o.replaceWith(...o.childNodes)}for(;(L=F.nextNode())!==null&&i.length<t;){if(L.nodeType===1){if(L.hasAttributes())for(let o of L.getAttributeNames())if(o.endsWith(k1)){let p=A[e++],l=L.getAttribute(o).split(k),d=/([.?@])?(.*)/.exec(p);i.push({type:1,index:M,name:d[2],strings:l,ctor:d[1]==="."?e1:d[1]==="?"?r1:d[1]==="@"?t1:E}),L.removeAttribute(o)}else o.startsWith(k)&&(i.push({type:6,index:M}),L.removeAttribute(o));if(S2.test(L.tagName)){let o=L.textContent.split(k),p=o.length-1;if(p>0){L.textContent=L1?L1.emptyScript:"";for(let l=0;l<p;l++)L.append(o[l],z()),F.nextNode(),i.push({type:2,index:++M});L.append(o[p],z())}}}else if(L.nodeType===8)if(L.data===w1)i.push({type:2,index:M});else{let o=-1;for(;(o=L.data.indexOf(k,o+1))!==-1;)i.push({type:7,index:M}),o+=k.length-1}M++}}static createElement(C,H){let V=$.createElement("template");return V.innerHTML=C,V}};function D(r,C,H=r,V){if(C===w)return C;let L=V!==void 0?H._$Co?.[V]:H._$Cl,M=K(C)?void 0:C._$litDirective$;return L?.constructor!==M&&(L?._$AO?.(!1),M===void 0?L=void 0:(L=new M(r),L._$AT(r,H,V)),V!==void 0?(H._$Co??=[])[V]=L:H._$Cl=L),L!==void 0&&(C=D(r,L._$AS(r,C.values),L,V)),C}var M1=class{constructor(C,H){this._$AV=[],this._$AN=void 0,this._$AD=C,this._$AM=H}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(C){let{el:{content:H},parts:V}=this._$AD,L=(C?.creationScope??$).importNode(H,!0);F.currentNode=L;let M=F.nextNode(),e=0,t=0,i=V[0];for(;i!==void 0;){if(e===i.index){let a;i.type===2?a=new W(M,M.nextSibling,this,C):i.type===1?a=new i.ctor(M,i.name,i.strings,this,C):i.type===6&&(a=new i1(M,this,C)),this._$AV.push(a),i=V[++t]}e!==i?.index&&(M=F.nextNode(),e++)}return F.currentNode=$,L}p(C){let H=0;for(let V of this._$AV)V!==void 0&&(V.strings!==void 0?(V._$AI(C,V,H),H+=V.strings.length-2):V._$AI(C[H])),H++}},W=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(C,H,V,L){this.type=2,this._$AH=m,this._$AN=void 0,this._$AA=C,this._$AB=H,this._$AM=V,this.options=L,this._$Cv=L?.isConnected??!0}get parentNode(){let C=this._$AA.parentNode,H=this._$AM;return H!==void 0&&C?.nodeType===11&&(C=H.parentNode),C}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(C,H=this){C=D(this,C,H),K(C)?C===m||C==null||C===""?(this._$AH!==m&&this._$AR(),this._$AH=m):C!==this._$AH&&C!==w&&this._(C):C._$litType$!==void 0?this.$(C):C.nodeType!==void 0?this.T(C):u2(C)?this.k(C):this._(C)}O(C){return this._$AA.parentNode.insertBefore(C,this._$AB)}T(C){this._$AH!==C&&(this._$AR(),this._$AH=this.O(C))}_(C){this._$AH!==m&&K(this._$AH)?this._$AA.nextSibling.data=C:this.T($.createTextNode(C)),this._$AH=C}$(C){let{values:H,_$litType$:V}=C,L=typeof V=="number"?this._$AC(C):(V.el===void 0&&(V.el=j.createElement(h2(V.h,V.h[0]),this.options)),V);if(this._$AH?._$AD===L)this._$AH.p(H);else{let M=new M1(L,this),e=M.u(this.options);M.p(H),this.T(e),this._$AH=M}}_$AC(C){let H=c2.get(C.strings);return H===void 0&&c2.set(C.strings,H=new j(C)),H}k(C){b1(this._$AH)||(this._$AH=[],this._$AR());let H=this._$AH,V,L=0;for(let M of C)L===H.length?H.push(V=new r(this.O(z()),this.O(z()),this,this.options)):V=H[L],V._$AI(M),L++;L<H.length&&(this._$AR(V&&V._$AB.nextSibling,L),H.length=L)}_$AR(C=this._$AA.nextSibling,H){for(this._$AP?.(!1,!0,H);C!==this._$AB;){let V=m2(C).nextSibling;m2(C).remove(),C=V}}setConnected(C){this._$AM===void 0&&(this._$Cv=C,this._$AP?.(C))}},E=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(C,H,V,L,M){this.type=1,this._$AH=m,this._$AN=void 0,this.element=C,this.name=H,this._$AM=L,this.options=M,V.length>2||V[0]!==""||V[1]!==""?(this._$AH=Array(V.length-1).fill(new String),this.strings=V):this._$AH=m}_$AI(C,H=this,V,L){let M=this.strings,e=!1;if(M===void 0)C=D(this,C,H,0),e=!K(C)||C!==this._$AH&&C!==w,e&&(this._$AH=C);else{let t=C,i,a;for(C=M[0],i=0;i<M.length-1;i++)a=D(this,t[V+i],H,i),a===w&&(a=this._$AH[i]),e||=!K(a)||a!==this._$AH[i],a===m?C=m:C!==m&&(C+=(a??"")+M[i+1]),this._$AH[i]=a}e&&!L&&this.j(C)}j(C){C===m?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,C??"")}},e1=class extends E{constructor(){super(...arguments),this.type=3}j(C){this.element[this.name]=C===m?void 0:C}},r1=class extends E{constructor(){super(...arguments),this.type=4}j(C){this.element.toggleAttribute(this.name,!!C&&C!==m)}},t1=class extends E{constructor(C,H,V,L,M){super(C,H,V,L,M),this.type=5}_$AI(C,H=this){if((C=D(this,C,H,0)??m)===w)return;let V=this._$AH,L=C===m&&V!==m||C.capture!==V.capture||C.once!==V.once||C.passive!==V.passive,M=C!==m&&(V===m||L);L&&this.element.removeEventListener(this.name,this,V),M&&this.element.addEventListener(this.name,this,C),this._$AH=C}handleEvent(C){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,C):this._$AH.handleEvent(C)}},i1=class{constructor(C,H,V){this.element=C,this.type=6,this._$AN=void 0,this._$AM=H,this.options=V}get _$AU(){return this._$AM._$AU}_$AI(C){D(this,C)}},g2={M:k1,P:k,A:w1,C:1,L:O2,R:M1,D:u2,V:D,I:W,H:E,N:r1,U:t1,B:e1,F:i1},W5=f1.litHtmlPolyfillSupport;W5?.(j,W),(f1.litHtmlVersions??=[]).push("3.3.3");var f2=(r,C,H)=>{let V=H?.renderBefore??C,L=V._$litPart$;if(L===void 0){let M=H?.renderBefore??null;V._$litPart$=L=new W(C.insertBefore(z(),M),M,void 0,H??{})}return L._$AI(r),L};var P1=globalThis,P=class extends f{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let C=super.createRenderRoot();return this.renderOptions.renderBefore??=C.firstChild,C}update(C){let H=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(C),this._$Do=f2(H,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return w}};P._$litElement$=!0,P.finalized=!0,P1.litElementHydrateSupport?.({LitElement:P});var I5=P1.litElementPolyfillSupport;I5?.({LitElement:P});(P1.litElementVersions??=[]).push("4.2.2");var k2={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},w2=r=>(...C)=>({_$litDirective$:r,values:C}),a1=class{constructor(C){}get _$AU(){return this._$AM._$AU}_$AT(C,H,V){this._$Ct=C,this._$AM=H,this._$Ci=V}_$AS(C,H){return this.update(C,H)}update(C,H){return this.render(...H)}};var{I:_5}=g2,b2=r=>r;var y2=()=>document.createComment(""),I=(r,C,H)=>{let V=r._$AA.parentNode,L=C===void 0?r._$AB:C._$AA;if(H===void 0){let M=V.insertBefore(y2(),L),e=V.insertBefore(y2(),L);H=new _5(M,e,r,r.options)}else{let M=H._$AB.nextSibling,e=H._$AM,t=e!==r;if(t){let i;H._$AQ?.(r),H._$AM=r,H._$AP!==void 0&&(i=r._$AU)!==e._$AU&&H._$AP(i)}if(M!==L||t){let i=H._$AA;for(;i!==M;){let a=b2(i).nextSibling;b2(V).insertBefore(i,L),i=a}}}return H},B=(r,C,H=r)=>(r._$AI(C,H),r),U5={},P2=(r,C=U5)=>r._$AH=C,B2=r=>r._$AH,o1=r=>{r._$AR(),r._$AA.remove()};var T2=(r,C,H)=>{let V=new Map;for(let L=C;L<=H;L++)V.set(r[L],L);return V},A1=w2(class extends a1{constructor(r){if(super(r),r.type!==k2.CHILD)throw Error("repeat() can only be used in text expressions")}dt(r,C,H){let V;H===void 0?H=C:C!==void 0&&(V=C);let L=[],M=[],e=0;for(let t of r)L[e]=V?V(t,e):e,M[e]=H(t,e),e++;return{values:M,keys:L}}render(r,C,H){return this.dt(r,C,H).values}update(r,[C,H,V]){let L=B2(r),{values:M,keys:e}=this.dt(C,H,V);if(!Array.isArray(L))return this.ut=e,M;let t=this.ut??=[],i=[],a,A,o=0,p=L.length-1,l=0,d=M.length-1;for(;o<=p&&l<=d;)if(L[o]===null)o++;else if(L[p]===null)p--;else if(t[o]===e[l])i[l]=B(L[o],M[l]),o++,l++;else if(t[p]===e[d])i[d]=B(L[p],M[d]),p--,d--;else if(t[o]===e[d])i[d]=B(L[o],M[d]),I(r,i[d+1],L[o]),o++,d--;else if(t[p]===e[l])i[l]=B(L[p],M[l]),I(r,L[o],L[p]),p--,l++;else if(a===void 0&&(a=T2(e,l,d),A=T2(t,o,p)),a.has(t[o]))if(a.has(t[p])){let v=A.get(e[l]),s=v!==void 0?L[v]:null;if(s===null){let x=I(r,L[o]);B(x,M[l]),i[l]=x}else i[l]=B(s,M[l]),I(r,L[o],s),L[v]=null;l++}else o1(L[p]),p--;else o1(L[o]),o++;for(;l<=d;){let v=I(r,i[d+1]);B(v,M[l]),i[l++]=v}for(;o<=p;){let v=L[o++];v!==null&&o1(v)}return this.ut=e,P2(r,i),w}});var R2="M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z";var F2="M16 17V19H2V17S2 13 9 13 16 17 16 17M12.5 7.5A3.5 3.5 0 1 0 9 11A3.5 3.5 0 0 0 12.5 7.5M15.94 13A5.32 5.32 0 0 1 18 17V19H22V17S22 13.37 15.94 13M15 4A3.39 3.39 0 0 0 13.07 4.59A5 5 0 0 1 13.07 10.41A3.39 3.39 0 0 0 15 11A3.5 3.5 0 0 0 15 4Z";var $2="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M15,12A3,3 0 0,1 12,15A3,3 0 0,1 9,12A3,3 0 0,1 12,9A3,3 0 0,1 15,12Z";var D2="M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z";var B1="M17,3H7A2,2 0 0,0 5,5V21L12,18L19,21V5C19,3.89 18.1,3 17,3Z";var E2="M19,19H5V8H19M16,1V3H8V1H6V3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3H18V1M17,12H12V17H17V12Z";var d1="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z";var N2="M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z",W2="M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M12 20C7.59 20 4 16.41 4 12S7.59 4 12 4 20 7.59 20 12 16.41 20 12 20M16.59 7.58L10 14.17L7.41 11.59L6 13L10 17L18 9L16.59 7.58Z";var I2="M16.59,5.59L18,7L12,13L6,7L7.41,5.59L12,10.17L16.59,5.59M16.59,11.59L18,13L12,19L6,13L7.41,11.59L12,16.17L16.59,11.59Z";var _2="M7.41,18.41L6,17L12,11L18,17L16.59,18.41L12,13.83L7.41,18.41M7.41,12.41L6,11L12,5L18,11L16.59,12.41L12,7.83L7.41,12.41Z";var n1="M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z";var U2="M11.03 19H5V5H7V7H17V5H19V9.5C19.72 9.8 20.4 10.24 21 10.82V5C21 3.9 20.11 3 19 3H14.82C14.4 1.84 13.3 1 12 1S9.6 1.84 9.18 3H5C3.9 3 3 3.9 3 5V19C3 20.11 3.9 21 5 21H13.06C12.65 20.74 12.26 20.45 11.9 20.1C11.57 19.76 11.27 19.39 11.03 19M12 3C12.55 3 13 3.45 13 4S12.55 5 12 5 11 4.55 11 4 11.45 3 12 3M20.31 17.9C20.75 17.21 21 16.38 21 15.5C21 13 19 11 16.5 11S12 13 12 15.5 14 20 16.5 20C17.37 20 18.19 19.75 18.88 19.32L22 22.39L23.39 21L20.31 17.9M16.5 18C15.12 18 14 16.88 14 15.5S15.12 13 16.5 13 19 14.12 19 15.5 17.88 18 16.5 18Z";var G2="M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2C6.47,2 2,6.47 2,12C2,17.53 6.47,22 12,22C17.53,22 22,17.53 22,12C22,6.47 17.53,2 12,2M14.59,8L12,10.59L9.41,8L8,9.41L10.59,12L8,14.59L9.41,16L12,13.41L14.59,16L16,14.59L13.41,12L16,9.41L14.59,8Z";var Q2="M 11,4L 13,4L 13,15L 11,15L 11,4 Z M 13,18L 13,20L 11,20L 11,18L 13,18 Z";var z2="M8,12H16V14H8V12M10,20H6V4H13V9H18V12.1L20,10.1V8L14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H10V20M8,18H12.1L13,17.1V16H8V18M20.2,13C20.3,13 20.5,13.1 20.6,13.2L21.9,14.5C22.1,14.7 22.1,15.1 21.9,15.3L20.9,16.3L18.8,14.2L19.8,13.2C19.9,13.1 20,13 20.2,13M20.2,16.9L14.1,23H12V20.9L18.1,14.8L20.2,16.9Z";var T1="M3,5H9V11H3V5M5,7V9H7V7H5M11,7H21V9H11V7M11,15H21V17H11V15M5,20L1.5,16.5L2.91,15.09L5,17.17L9.59,12.59L11,14L5,20Z";var R1="M10,19H13V22H10V19M12,2C17.35,2.22 19.68,7.62 16.5,11.67C15.67,12.67 14.33,13.33 13.67,14.17C13,15 13,16 13,17H10C10,15.33 10,13.92 10.67,12.92C11.33,11.92 12.67,11.33 13.5,10.67C15.92,8.43 15.32,5.26 12,5A3,3 0 0,0 9,8H6A6,6 0 0,1 12,2Z";var F1="M11,18H13V16H11V18M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,6A4,4 0 0,0 8,10H10A2,2 0 0,1 12,8A2,2 0 0,1 14,10C14,12 11,11.75 11,15H13C13,12.75 16,12.5 16,10A4,4 0 0,0 12,6Z";var K2="M22 20.7L3.3 2L2 3.3L3 4.3V19C3 20.1 3.9 21 5 21H19.7L20.7 22L22 20.7M5 19V6.3L12.6 13.9L11.1 15.8L9 13.1L6 17H15.7L17.7 19H5M8.8 5L6.8 3H19C20.1 3 21 3.9 21 5V17.2L19 15.2V5H8.8";var j2="M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z";var q2="M17,13H7V11H17M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z";var J2="M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M7,13H17V11H7";var X2="M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z";var Y2="M17.65,6.35C16.2,4.9 14.21,4 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C15.73,20 18.84,17.45 19.73,14H17.65C16.83,16.33 14.61,18 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6C13.66,6 15.14,6.69 16.22,7.78L13,11H20V4L17.65,6.35Z";var C5="M5,3C3.89,3 3,3.89 3,5V19C3,20.11 3.89,21 5,21H19C20.11,21 21,20.11 21,19V5C21,3.89 20.11,3 19,3H5M5,5H19V19H5V5M7,7V9H17V7H7M7,11V13H17V11H7M7,15V17H14V15H7Z";var H5="M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M16.24,7.76C15.07,6.58 13.53,6 12,6V12L7.76,16.24C10.1,18.58 13.9,18.58 16.24,16.24C18.59,13.9 18.59,10.1 16.24,7.76Z";var G5=[{handle:"father_handle",relation:"frel"},{handle:"mother_handle",relation:"mrel"}];function Q5(r,C){let H=r.parent_family_list??[],V=H.map(M=>C.get(M)).filter(Boolean),L=V.map(M=>({family:M,child:M.child_ref_list?.find(e=>e.ref===r.handle)}));return G5.map(M=>{let e=L.filter(({family:a,child:A})=>a[M.handle]&&A?.[M.relation]==="Birth");if(new Set(e.map(({family:a})=>a[M.handle])).size>1)return{state:"review",reason:"Conflicting birth-parent links"};if(V.length!==H.length)return{state:"unavailable"};if(e.length){let a=e[0].family;return{handle:a[M.handle],family:a}}let i=L.find(({family:a})=>a[M.handle]);if(i){let a=i.child?.[M.relation];return{state:"review",reason:a?`Parent relationship: ${a}`:"Parent relationship needs review",family:i.family}}return{state:"missing",family:V.length===1?V[0]:void 0}})}function $1(r,C,H,V){let L=[[{key:"",person:r,ancestors:new Set([r.handle])}]];for(let M=1;M<=C;M++){let e=[];for(let t of L[M-1])t.person&&Q5(t.person,V).forEach((i,a)=>{let o={key:t.key+a,child:t.person,family:i.family};if(!i.handle){e.push({...o,state:i.state,reason:i.reason});return}if(t.ancestors.has(i.handle)){e.push({...o,state:"review",reason:"Circular parent link"});return}let p=H.get(i.handle);e.push(p?{...o,person:p,ancestors:new Set([...t.ancestors,p.handle])}:{...o,state:"unavailable",pendingHandle:i.handle})});L.push(e)}return L}var V5={missing:0,recorded:1,cited:2},z5=["Vitals missing","Needs citation","Vitals cited"];function D1(r,C,H,{citations:V=new Map,probablyLiving:L=!1}={}){function M(d,v,s,{preferred:x,proxies:Z=[],family:c,unknownReason:S}={}){let u=[...new Set(v.map(h=>h.ref).filter(Boolean))],g=u.map(h=>H.get(h)).filter(Boolean),c1=g.filter(h=>h.type===s),r2=g.filter(h=>Z.includes(h.type)),y=c1.find(h=>h.handle===x)??c1[0]??r2[0];if(!y)return g.length<u.length?{label:d,state:"unavailable",family:c}:S?{label:d,state:"review",reason:S,family:c}:{label:d,state:"missing",family:c};let t2=y.type===s?c1:r2,i2=new Set(t2.map(h=>JSON.stringify([h.profile?.date||h.date?.text||"",h.place||""])));return{label:d,event:y,family:c,state:y.citation_list?.some(h=>V.get(h)?.media_list?.length)?"cited":"recorded",missingPlace:!y.place&&!y.profile?.place_name,proxy:y.type!==s,review:i2.size>1,alternatives:i2.size>1?t2.filter(h=>h!==y):[]}}let e=(r.event_ref_list??[]).filter(d=>d.role==="Primary"||!d.role),t=[M("Birth",e,"Birth",{preferred:r.event_ref_list?.[r.birth_ref_index]?.ref,proxies:["Baptism","Christening"]}),M("Death",e,"Death",{preferred:r.event_ref_list?.[r.death_ref_index]?.ref,proxies:["Burial","Cremation"],unknownReason:"No death or burial is visible, and visible records do not establish whether a death record applies."})];L&&t[1].state==="review"&&t.pop();let i=[...new Set(r.family_list??[])];for(let d of i){let v=C.get(d);if(!v){t.push({label:"Marriage",state:"unavailable"});continue}if(v.father_handle!==r.handle&&v.mother_handle!==r.handle)continue;let s=M("Marriage",v.event_ref_list??[],"Marriage",{family:v}),x=v.father_handle===r.handle?v.mother_handle:v.father_handle;x&&x!==r.handle&&(s.spouseHandle=x),s.state==="missing"&&v.type!=="Married"&&(s.state=v.type==="Unmarried"?"excluded":"review",s.reason=v.type==="Unmarried"?"Family recorded as unmarried.":"Check the status of this union."),t.push(s)}t.some(d=>d.label==="Marriage")||t.push({label:"Marriage",state:"review",reason:"No marriage or established exclusion is visible."});let a=t.filter(d=>d.state in V5),A=a.filter(d=>d.state==="cited").length,o=t.some(d=>d.review||d.missingPlace||d.proxy||["review","unavailable"].includes(d.state)),p=Math.min(...a.map(d=>V5[d.state])),l=t.filter(d=>d.state==="excluded").length;return{items:t,cited:A,applicable:a.length,excluded:l,band:z5[p]??"Needs review",needsReview:o}}function L5(r,C,H){return r.flatMap(V=>{let[L,M,e]=V.parts;if(M!==C.handle)return[];let t=L==="event-task"?H.get(e):void 0;return[{...V,event:t,group:t?.type??(L==="event-task"?"Event unavailable":"General")}]})}async function p1(r,C,H,{allowNotFound:V=!1}={}){let{data:L,error:M,errorDetail:e}=await r(`/api/${C}/?${new URLSearchParams(H)}`);if(V&&e?.status===404)return[];if(M||!Array.isArray(L))throw new Error("Gramps could not load the requested records.");return L}async function b(r,C,H,V,L,M){let e=[...new Set(H.filter(t=>t&&!V.has(t)))];for(let t=0;t<e.length;t+=50){let i=e.slice(t,t+50),a=await p1(r,C,{handles:i.join(","),...M&&{profile:M}});for(let A of i)V.add(A);for(let A of a)V.has(A.handle)&&L.set(A.handle,A)}}async function _1(r,C,H,{allowLivingEstimate:V=!1,onPedigree:L,onVitals:M}={}){let[e]=await p1(r,"people",{gramps_id:C,profile:"self"},{allowNotFound:!0});if(!e)return null;let t=new Map([[e.handle,e]]),i=new Map,a=new Map,A=new Set([e.handle]),o=new Set,p=[[{person:e}]];for(let x=0;x<=H;x++){let c=p[x].flatMap(u=>u.person?[u.person]:[]).flatMap(u=>[...u.family_list??[],...x<H?u.parent_family_list??[]:[]]);if(await b(r,"families",c,o,i),x===H)break;let S=$1(e,x+1,t,i);await b(r,"people",S[x+1].map(u=>u.pendingHandle),A,t,"self"),p=$1(e,x+1,t,i)}L?.({root:e,rows:p,families:i});let l=[...[...t.values()].flatMap(x=>(x.event_ref_list??[]).filter(Z=>Z.role==="Primary"||!Z.role)),...[...i.values()].flatMap(x=>x.event_ref_list??[])];await b(r,"events",l.map(x=>x.ref),new Set,a,"self");let d=new Map;await b(r,"citations",[...a.values()].flatMap(x=>x.citation_list??[]),new Set,d);let v=new Map([...t].map(([x,Z])=>[x,D1(Z,i,a,{citations:d})])),s={root:e,rows:p,checklists:v,citations:d,events:a,families:i};if(V){let x=[...v].filter(([,{items:Z}])=>{let[c,S]=Z;return c.event?.type==="Birth"&&S.state==="review"&&/\b[0-9]{4}\b/.test(c.event.profile?.date??c.event.date?.text??"")});x.length&&M?.(s);for(let Z=0;Z<x.length;Z+=8)await Promise.allSettled(x.slice(Z,Z+8).map(async([c,S])=>{let{data:u,error:g}=await r(`/api/living/${encodeURIComponent(c)}`);!g&&u?.living===!0&&v.get(c)===S&&v.set(c,D1(t.get(c),i,a,{citations:d,probablyLiving:!0}))}))}return s}async function e5(r,C,H){let V=new Map,L=new Map,M=C.flatMap(e=>e.event?.citation_list??[]);for(let e of M){let t=H.get(e);t&&V.set(e,t)}return await b(r,"sources",[...V.values()].map(e=>e.source_handle),new Set,L),{citations:V,sources:L}}async function r5(r,C){let H=new Map;return await b(r,"people",C.map(V=>V.spouseHandle),new Set,H,"self"),H}var t5="Research Progress: Completion",i5="Done";function a5(r){return r.type===t5&&r.value===i5}function T(r){return r?.attribute_list?.some(a5)??!1}async function o5({apiGet:r,apiPut:C},H,V){let L=`/api/people/${encodeURIComponent(H)}`;for(let M=0;M<2;M++){let{data:e,error:t,etag:i}=await r(L);if(t||e?.handle!==H||!i)break;if(T(e)===V)return e.attribute_list??[];let a=(e.attribute_list??[]).filter(p=>!a5(p));V&&a.push({_class:"Attribute",type:t5,value:i5,private:!1,citation_list:[],note_list:[]});let A=i.replace(/:(br|deflate|gzip|zstd)"$/,'"'),o=await C(L,{...e,attribute_list:a},{headers:{"If-Match":A},dbChanged:!1});if(!o.error)return a;if(o.errorDetail?.status!==412)break}throw new Error("The research status could not be saved.")}async function A5(r,C,H,V){let L=t=>(t.citation_list??[]).filter(i=>!H||i===H),M=new Map,e=new Map;if(C&&(await b(C,"citations",r.flatMap(L),new Set,M),await b(C,"sources",[...M.values()].map(t=>t.source_handle),new Set,e)),V)for(let t of[...r,...M.values()])t.gramps_id&&(V[t.handle]=t.gramps_id);return r.map(t=>[t.handle,t.type,t.date??t.profile?.date??"",t.place??"",L(t).sort().map(i=>{let a=M.get(i),A=e.get(a?.source_handle);return[i,a?.change??null,a?.source_handle??null,A?.change??null,!!A,a?.media_list?.map(o=>o.ref).sort()??[]]})]).sort((t,i)=>t[0].localeCompare(i[0]))}async function U1(r,C,H=[],V,L){let M=C??r,e=JSON.stringify(L?["citation",M.handle,r.handle,L]:[C?"family":"event",M.handle,C?"marriage":r.handle]),t=await q(e),i=Object.create(null),a=await A5(L?[r]:[r,...H],V,L,i);return{key:e,handle:t,citationHandle:L,basis:a,ids:i,family:!!C,endpoint:`/api/${C?"families":"events"}/${encodeURIComponent(M.handle)}`}}function d5(r,C){if(!Array.isArray(r?.basis)||!C)return[];let H=(e,t)=>JSON.stringify(e)===JSON.stringify(t),V=(e,t)=>{let i=C.ids?.[t]??r.ids?.[t];return i?`${e} ${i}`:`A ${e.toLowerCase()}`},L=new Set,M=new Map(C.basis.map(e=>[e[0],e]));for(let[e,t,i,a,A]of r.basis){let o=V("Event",e),p=M.get(e);if(!p){L.add(`${o} is no longer part of this review.`);continue}M.delete(e),H(t,p[1])||L.add(`${o} type changed.`),H(i,p[2])||L.add(`${o} date changed.`),H(a,p[3])||L.add(`${o} place changed.`);let l=new Map(p[4].map(d=>[d[0],d]));for(let[d,v,s,x,Z,c]of A){let S=V("Citation",d),u=l.get(d);if(!u){L.add(`${S} is no longer linked to the event.`);continue}l.delete(d),H(c,u[5])||L.add(`${S} has different media attachments.`),(s!==u[2]||x!==u[3]||Z!==u[4])&&L.add(`${S} source changed or its availability changed.`),v!==u[1]&&L.add(`${S} record changed or its availability changed.`)}for(let d of l.keys())L.add(`${V("Citation",d)} was added to the event.`)}for(let e of M.keys())L.add(`${V("Event",e)} was added to this review.`);return[...L]}var n5="Progress Tracking Review",W1=`

Progress Tracking data
`;function p5(r){let[C,H,V,L]=JSON.parse(r.key),M=C==="family"||C==="citation"&&H!==V?[["Family",H]]:[];return C!=="family"&&M.push(["Event",V]),L&&M.push(["Citation",L]),M}function K5(r,C){let H=(r.text?.tags??[]).filter(L=>L.name==="link").map(L=>L.value).sort(),V=p5(C).map(([L,M])=>`gramps://${L}/handle/${M}`).sort();return JSON.stringify(H)===JSON.stringify(V)}async function m5(r,C,H){if(!r?.private||r.type!==n5||!K5(r,C))return null;let V=r.text.string,L=V.lastIndexOf(W1);if(L<0)throw new Error("This review uses an unsupported format.");let M=JSON.parse(V.slice(L+W1.length));if(M.version!==1)throw new Error("This review uses an unsupported format.");let e=M.basis===await q(JSON.stringify(C.basis))?C.basis:null,t=V.slice(V.indexOf(`

`)+2,L);return{review:{...M,basis:e,conclusion:t},note:r,etag:H,remapped:r.handle!==C.handle}}async function m1(r,C){let H=await r(`/api/notes/${C.handle}`);if(H.errorDetail?.status===404)return null;if(H.error||!H.data?.private)throw new Error("The review could not be read.");let V=await m5(H.data,C,H.etag);if(!V)throw new Error("This Note is not a review of the selected claim.");return V}async function G1(r,C){let H=await r(`${C}?backlinks=true`);if(H.errorDetail?.status===404)return new Map;if(H.error||!H.data)throw new Error("The review could not be read.");let V=new Map;return await b(r,"notes",H.data.backlinks?.note??[],new Set,V),V}async function Q1(r,C,H){let V=H??await G1(r,C.endpoint);if(V.get(C.handle))return m1(r,C);let M=(await Promise.all([...V.values()].map(e=>m5(e,C)))).filter(Boolean);if(M.length>1)throw new Error("Multiple imported assessments link to this claim. Inspect the review Notes in Gramps.");return M[0]??null}async function j5(r,C,H,V){let L=r.citationHandle?{verified:"Supports",contradicted:"Contradicts",uncertain:"Inconclusive"}:{verified:"Verified",contradicted:"Contradicted",uncertain:"Uncertain"},M=[],e=`${r.citationHandle?"Citation":"Claim"} review: ${L[C.outcome]??"Reviewed"}
`;for(let[i,a]of p5(r))M.push({name:"link",value:`gramps://${i}/handle/${a}`,ranges:[[e.length,e.length+i.length]]}),e+=i+" ";let t={version:1,basis:V??await q(JSON.stringify(r.basis)),...V?{}:{snapshot:{basis:r.basis,ids:r.ids}},outcome:C.outcome,...H};return{_class:"StyledText",tags:M,string:e.trimEnd()+`

`+C.conclusion+W1+JSON.stringify(t)}}function I1(r){if(!r)throw new Error("Gramps did not provide a record revision.");return{headers:{"If-Match":r.replace(/:(br|deflate|gzip|zstd)"$/,'"')},dbChanged:!1}}async function l5(r,C,H,V,L){let{apiGet:M,apiPost:e,apiPut:t}=r,i=`/api/notes/${C.handle}`,a=await M(C.endpoint);if(a.error||!a.etag||!L())throw new Error("The claim could not be opened for editing.");if(C.family&&C.basis.some(([x])=>!a.data.event_ref_list?.some(Z=>Z.ref===x)))throw new Error("The marriage record changed. Reload the chart.");let A=await Promise.all(C.basis.map(async([x])=>{let Z=await M(`/api/events/${encodeURIComponent(x)}?profile=self`);if(Z.error||Z.data?.handle!==x)throw new Error("The evidence changed. Reload the chart.");return Z.data}));if(JSON.stringify(await A5(A,M,C.citationHandle))!==JSON.stringify(C.basis))throw new Error("The evidence changed. Reload the chart.");let o=await m1(M,C);if(!L())return;if(o&&(!V||V.etag!==o.etag))throw new Error("A saved review already exists. Reopen the review to see the latest version.");if(!o&&V)throw new Error("The saved review is no longer available.");let{data:p}=await M("/api/users/-/",{background:!0}),l=p?.name?{name:p.name,id:p.user_id??null}:null,d=new Date().toISOString(),v=await j5(C,H,{createdAt:o?o.review.createdAt:d,createdBy:o?o.review.createdBy:l,updatedAt:d,updatedBy:l});if(!L())return;if((o?await t(i,{...o.note,text:v},I1(o.etag)):await e("/api/notes/",{_class:"Note",handle:C.handle,private:!0,type:n5,text:v},{dbChanged:!1})).error)throw new Error("The review save was not confirmed. Reopen it before retrying.")}async function q(r){let C=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(r));return Array.from(new Uint8Array(C).slice(0,16),H=>H.toString(16).padStart(2,"0")).join("")}var z1="Research Progress: Action",v5="Research Progress: Scope",x5="Research Progress: Rationale",s5="Research Progress: Outcome",Z5="Research Progress: Notes",E1="Research Progress: Prior description";async function l1(r,C){let H=JSON.stringify(["research-action",...r]);return{key:H,title:C,handle:await q(H)}}async function J(r,C){let H=await r(`/api/sources/${C.handle}`);if(H.errorDetail?.status===404)return null;let{data:V,etag:L}=H;if(H.error||!V?.private)throw new Error("The research action could not be read.");let M=new Map((V.attribute_list??[]).map(e=>[e.type,e.value]));if(M.get(z1)!==JSON.stringify([1,C.key]))throw new Error("This action uses an unsupported format.");return{source:V,etag:L,scope:M.get(v5)??"",rationale:M.get(x5)??"",outcome:M.get(s5)??"",status:M.get("Status")??"Open",priority:M.get("Priority")??"",notes:M.get(Z5)??""}}async function q5(r,C){let H=()=>p1(r.apiGet,"tags",{}),V=(await H()).find(L=>L.name==="ToDo");if(!V&&C()&&(await r.apiPost("/api/tags/",{name:"ToDo"},{dbChanged:!1}),V=(await H()).find(L=>L.name==="ToDo")),!V)throw new Error("Gramps could not load the ToDo tag.");return V.handle}function M5({scope:r,rationale:C,outcome:H,notes:V}){return`Search scope
${r}

Rationale
${C}

Outcome
${H||"Pending"}${V?`

Notes
${V}`:""}`}function N1(r,C,H){let V=H?.tags?.[0],[L,M]=V?.ranges?.[0]??[];if(H?.tags?.length===1&&V.name==="link"&&V.value?.startsWith("gramps://Person/handle/")&&L===8&&H.string.startsWith("Person: ")&&H.string.slice(M,M+2)===`

`)return{...H,string:`${H.string.slice(0,M)}

${M5(r)}`};let e=M5(r);if(!C)return{_class:"StyledText",string:e,tags:[]};let t="Person: ";return{_class:"StyledText",string:`${t}${C.name}

${e}`,tags:[{name:"link",value:`gramps://Person/handle/${C.handle}`,ranges:[[t.length,t.length+C.name.length]]}]}}async function K1(r,C,H,V,L){H={...V,...H};let M=new Map([[z1,JSON.stringify([1,C.key])],[v5,H.scope],[x5,H.rationale],[s5,H.outcome],["Status",H.status],[Z5,H.notes],["Priority",H.priority]]),e=[...(V?.source.attribute_list??[]).filter(o=>!M.has(o.type)),...[...M].filter(([,o])=>o!==void 0&&o!=="").map(([o,p])=>({_class:"SrcAttribute",type:o,value:p,private:!1}))],t=await q(JSON.stringify(["task-description",C.key])),i=N1(H,C.person),a=o=>({_class:"Note",handle:t,type:"To Do",private:!0,tag_list:o,text:i});if(V){if(!L())return null;let o=I1(V.etag),p=V.source.note_list??[],l,d=p,v;if(p.includes(t)){let x=await r.apiGet(`/api/notes/${t}`);if(x.error||!x.data?.private)throw new Error("Gramps could not open the task description.");let Z=x.data;if(i=N1(H,C.person,Z.text),Z.text.string!==i.string||JSON.stringify(Z.text.tags)!==JSON.stringify(i.tags)){let c=V.source.attribute_list?.find(g=>g.type===E1)?.value,S=N1(V,void 0,Z.text),u=JSON.stringify(Z.text.tags??[])===JSON.stringify(S.tags);if(Z.text.string!==S.string&&Z.text.string!==c||!u)i=Z.text;else{v=Z.text.string;let g=I1(x.etag);l=()=>r.apiPut(`/api/notes/${t}`,{...Z,text:i},g)}}}else if(!p.length){let x=a(V.source.tag_list??[]),Z=await r.apiGet(`/api/notes/${t}`);if(Z.errorDetail?.status===404){if(!L())return null;if((await r.apiPost("/api/notes/",x,{dbChanged:!1})).error)throw new Error("The task description could not be created. Retry to check it.")}else if(Z.error||!Z.data?.private||Z.data.text?.string!==i.string)throw new Error("A different task description already exists.");d=[t]}if(!L())return null;if((await r.apiPut(`/api/sources/${C.handle}`,{...V.source,title:H.title??V.source.title,attribute_list:v===void 0?e:[...e.filter(x=>x.type!==E1),{_class:"SrcAttribute",type:E1,value:v,private:!1}],note_list:d},o)).error)throw new Error("The action save was not confirmed. Reopen it to check the latest version.");if(l&&L()&&(await l()).error)throw new Error("The task was saved, but Gramps did not confirm the description update.")}else{let o=await q5(r,L);if(!L())return null;await r.apiPost("/api/objects/",[{_class:"Source",handle:C.handle,title:C.title,private:!0,tag_list:[o],attribute_list:e,note_list:[t]},a([o])],{dbChanged:!1})}if(!L())return null;let A=await J(r.apiGet,C);if(!A)throw new Error("The action could not be found after saving. Retry to check for an existing action.");return A}async function c5(r){let C=JSON.stringify({rules:[{name:"HasTag",values:["ToDo"]}]}),H=[],V=new Set,L=100;for(let M=1;;M++){let e=await p1(r,"sources",{rules:C,page:M,pagesize:L,sort:"gramps_id"});for(let t of e){if(!t.private||V.has(t.handle))continue;V.add(t.handle);let i=new Map(t.attribute_list?.map(({type:a,value:A})=>[a,A]));try{let[a,A]=JSON.parse(i.get(z1)),[o,...p]=JSON.parse(A),l={"person-task":3,"event-task":4};if(a!==1||o!=="research-action"||p.length!==l[p[0]]||!p.every(d=>typeof d=="string"&&d))continue;H.push({parts:p,title:t.title,source:t,status:i.get("Status")??"Open",priority:i.get("Priority")??""})}catch{}}if(e.length<L)return H}}function u5(r,C,H,V){let L=H==="all"?"":H.slice(0,C),M=2**(C-L.length),e=(parseInt(L,2)||0)*M,t=Math.max(1,M/64),i=Array.from({length:M/t},(A,o)=>({start:e+o*t,size:t,members:[],counts:new Map})),a=0;for(let A of r){if(!A.key.startsWith(L))continue;let o=parseInt(A.key,2)||0,p=i[Math.floor((o-e)/t)];p.members.push(A);let l=V(A);p.counts.set(l,(p.counts.get(l)??0)+1),A.person&&a++}return{generation:C,positions:M,identified:a,segments:i}}var J5={status:[["Open","Open",X2,"#2674b9"],["In Progress","In Progress",H5,"#a75309"],["Blocked","Blocked",q2,"#b83338"],["Done","Done",N2,"#287645"]],priority:[["","Set priority"],["1","High",_2,"#b83338"],["5","Medium",$2,"#666"],["9","Low",I2,"#287645"]]};function j1(r,C,{title:H,row:V,disabled:L,change:M}={}){let e=J5[r],t=e.find(([s])=>s===C),i=Number(C),a=r==="priority"&&C&&Number.isFinite(i)?e[i<5?1:i===5?2:3]:void 0,[,A,o,p]=t??a??[C,C],l=!V&&!L&&globalThis.CSS?.supports("appearance: base-select"),d=(s,x)=>s?n`<grampsjs-icon path=${s} color=${x} aria-hidden="true"></grampsjs-icon>`:m,v=r==="status"?"Status":H?"Priority":"Priority (optional)";return n`<span class="task-control ${V?"task-pill":""}">
    ${l?m:d(o,p)}
    ${V||L?A:m}
    ${L?m:n`<select class=${l?"task-custom-select":""} name=${r} aria-label=${H?`${v} \xB7 ${H}`:v}
      @change=${M??m}>
      ${l?n`<button type="button"><selectedcontent></selectedcontent></button>`:m}
      ${(t?e:[...e,[C,A,o,p]]).map(([s,x,Z,c])=>n`
        <option value=${s} .selected=${s===C}>${l?d(Z,c):m}${x}</option>`)}
    </select>`}
  </span>`}var S5=S1`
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
  .chart-header, .chart-controls, form, .legend {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: .75rem 1.25rem;
  }
  .chart-header { justify-content: space-between; margin-bottom: 1rem; }
  .chart-header h1 { margin: 0; }
  .chart-controls, form { align-items: end; min-width: 0; }
  label, .root-picker { display: grid; gap: .25rem; font-weight: 600; }
  input, select, button { font: inherit; }
  input, select, form button, .root-control {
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
  .pedigree-panel {
    margin-block: 1rem;
    padding: clamp(.65rem, 2vw, 1.15rem);
    border: 1px solid color-mix(in srgb, var(--research-ink) 12%, transparent);
    border-radius: .75rem;
    background: color-mix(in srgb, var(--md-sys-color-surface, #fff), var(--research-ink) 4%);
  }
  .chart-scroll, .branch-scroll { overflow-x: auto; }
  .chart { display: grid; grid-template-columns: minmax(0, 1fr); gap: .2rem; overflow: clip; }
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
  .chart .cell.overview, .chart .cell.square {
    container-type: inline-size;
    overflow: clip;
  }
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
  [data-band='Beyond known parents'], [data-band='Vitals unassessed'] {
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
    box-shadow: inset 0 0 0 2px currentColor;
    z-index: 1;
  }
  :host([data-dark-theme]) .cell[aria-pressed='true'] {
    box-shadow: inset 0 0 0 2px #fafafa;
  }
  .cell:focus-visible { z-index: 2; outline-offset: 1px; }
  .cell-name { font-weight: 500; overflow-wrap: anywhere; min-width: 0; }
  .cell[aria-pressed='true'] :is(.cell-name, .overview-name) { font-weight: 800; }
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
  .overview-name { display: none; font-weight: 500; min-inline-size: 0; max-inline-size: 100%; text-align: center; }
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
  .legend li[data-band='Beyond known parents'] { color: var(--research-ink); }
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
    grid-template-columns: minmax(min-content, 8.5rem) minmax(0, 1fr) auto;
    align-items: start;
    gap: .35rem .65rem;
    padding-block: .35rem;
    border-top: 1px solid var(--md-sys-color-outline-variant, #bcc6c0);
    font-size: .85rem;
    line-height: 1.35;
  }
  .event-label, .event-evidence { overflow-wrap: anywhere; }
  .event-facts { display: flex; flex-wrap: wrap; align-items: center; gap: .2rem; }
  .event-label-heading { display: inline-flex; align-items: center; gap: .25em; white-space: nowrap; }
  .event-subheading {
    color: var(--md-sys-color-on-surface-variant, #4f5a56);
    font-size: .78rem;
  }
  .item-research {
    margin-top: .25rem;
    font-size: .78rem;
  }
  .research-disclosure {
    display: inline-flex;
    align-items: center;
    gap: .4em;
    width: fit-content;
    padding: .22rem .4rem .22rem .2rem;
    border: 0;
    border-radius: .3rem;
    background: transparent;
    color: var(--md-sys-color-on-surface, #242c2a);
    font-weight: 550;
    text-align: start;
    cursor: pointer;
    list-style: none;
  }
  .research-disclosure::-webkit-details-marker { display: none; }
  .research-disclosure grampsjs-icon {
    flex: none;
    width: 1.05em;
    height: 1.05em;
    color: var(--md-sys-color-primary, #155f4b);
  }
  details[open] > .research-disclosure > .residence-disclosure-icon,
  .research-disclosure[aria-expanded="true"] grampsjs-icon { transform: rotate(90deg); }
  .research-disclosure:hover {
    background: color-mix(in srgb, currentColor 8%, transparent);
  }
  .research-disclosure:focus-visible {
    outline: 2px solid var(--md-sys-color-primary, #155f4b);
    outline-offset: 2px;
  }
  .research-tools {
    display: flex;
    flex-wrap: wrap;
    align-items: start;
    gap: .4rem .65rem;
    margin: .4rem 0 .2rem;
  }
  .icon-action { display: inline-flex; align-items: center; gap: .35em; }
  .icon-action grampsjs-icon { width: 1em; height: 1em; flex: none; }
  .research-tools:has(> .research-editor) > :not(.research-editor) { display: none; }
  .research-editor { width: min(100%, 28rem); min-width: 0; }
  .optional-research {
    display: grid;
    gap: .6rem;
    border-top: 1px solid var(--md-sys-color-outline-variant, #bcc6c0);
    margin-top: .35rem;
    padding-top: .55rem;
    font-size: .85rem;
  }
  .optional-research:empty { display: none; }
  .person-task-list { list-style: none; padding: 0; margin: .25rem 0; }
  .residence-list {
    list-style: none;
    padding: 0;
    margin: .35rem 0 .65rem;
    border: 1px solid var(--md-sys-color-outline-variant, #ddd5c9);
    border-radius: 8px;
  }
  .residence-list > li { padding: .22rem .6rem; }
  .residence-list > li + li {
    border-block-start: 1px solid color-mix(in srgb, var(--md-sys-color-outline-variant, #ddd5c9) 55%, transparent);
  }
  .residence-claim {
    display: grid;
    grid-template-columns: minmax(8rem, 24%) minmax(0, 1fr) auto;
    align-items: center;
    gap: .5rem;
  }
  .residence-date { font-weight: 600; }
  .residence-place { overflow-wrap: anywhere; }
  .residence-actions {
    display: grid;
    grid-template-columns: 28px 28px 32px;
    align-items: center;
    justify-items: center;
  }
  .residence-review { display: grid; place-items: center; }
  .residence-review .claim-status { margin: 0; }
  .residence-list > li > .event-tasks { margin-inline-start: .25rem; }
  @media (max-width: 520px) {
    .residence-claim {
      grid-template-columns: minmax(0, 1fr) auto;
      gap: .05rem .45rem;
    }
    .residence-place { grid-column: 1; grid-row: 2; }
    .residence-actions { grid-column: 2; grid-row: 1 / span 2; }
  }
  .research-form {
    display: grid;
    gap: .5rem;
    margin-block: .5rem;
  }
  .research-form label {
    display: grid;
    gap: .2rem;
  }
  .research-form select, .research-form textarea {
    box-sizing: border-box;
    width: 100%;
    padding: .4rem;
    font: inherit;
    color: var(--md-sys-color-on-surface, #202422);
    background: var(--md-sys-color-surface, #fff);
    border: 1px solid var(--md-sys-color-outline, #747b76);
    border-radius: .25rem;
  }
  .research-form input, .research-form textarea, .research-form select { font-weight: normal; }
  .research-form textarea {
    min-height: 3.5rem;
    resize: vertical;
  }
  .research-form .detail-action { justify-self: start; }
  .research-form-actions { display: flex; flex-wrap: wrap; gap: .4rem; }
  .evidence-list { margin: .1rem 0 0; padding-inline-start: .85rem; }
  .citation-media-warning, .claim-status {
    display: inline-grid;
    place-items: center;
    vertical-align: -.14em;
    width: 1em;
    height: 1em;
    border-radius: 50%;
  }
  .citation-media-warning {
    margin-inline-start: .25em;
    background: var(--research-recorded);
    color: #574214;
  }
  .citation-media-warning grampsjs-icon, .claim-status grampsjs-icon { width: .65em; height: .65em; }
  .claim-statuses { display: grid; justify-items: end; gap: .25rem; }
  .claim-status {
    margin-inline-end: .3em;
    border: 0;
    padding: 0;
    font: inherit;
    cursor: pointer;
    color: var(--review-ink, #39414a);
    background: var(--review-fill, #c4c9cf);
  }
  .claim-status[data-outcome="verified"] { --review-fill: #a3cfb1; --review-ink: #204c32; }
  .claim-status[data-outcome="contradicted"] { --review-fill: #efba89; --review-ink: #623511; }
  .claim-status:not([data-outcome="verified"]):not([data-outcome="contradicted"]) grampsjs-icon {
    width: .58em;
    height: .58em;
  }
  .claim-status:hover:not(:disabled), .claim-status[aria-expanded="true"] {
    background: color-mix(in srgb, var(--review-fill, #c4c9cf) 87%, currentColor);
  }
  .review-metadata { font-size: .85em; color: var(--md-sys-color-on-surface-variant, currentColor); }
  .claim-review-editor { display: grid; gap: .65rem; }
  .claim-review-editor .research-form { margin-block: 0; }
  .review-evidence-warning {
    display: grid;
    gap: .25rem;
    padding: .55rem .7rem;
    border-radius: .25rem;
    background: color-mix(in srgb, var(--research-recorded) 12%, transparent);
  }
  .saved-review-summary {
    padding-block-end: .5rem;
    border-bottom: 1px solid var(--md-sys-color-outline-variant, #bcc6c0);
  }
  .saved-review-summary .review-metadata { margin-block-start: .25rem; }
  .event-label-heading > .claim-status { margin-inline: 6px 0; flex: none; }
  .citation-list { list-style: none; margin: .35rem 0; padding: 0; }
  .citation-row {
    display: grid;
    grid-template-columns: 1.4em minmax(0, 1fr) minmax(4.8em, auto);
    align-items: start;
    gap: .45em;
    padding-block: .4em;
  }
  .citation-row + .citation-row { border-block-start: 1px solid color-mix(in srgb, var(--md-sys-color-outline-variant, #ddd5c9) 55%, transparent); }
  .citation-marker { display: grid; place-items: center; min-height: 1.5em; }
  .citation-marker .claim-status { margin: 0; }
  .citation-marker .record-link { width: 1.4em; height: 1.5em; }
  .citation-text { display: grid; gap: .12em; overflow-wrap: anywhere; }
  .citation-locator, .citation-media-count {
    font-size: .85em;
    color: var(--md-sys-color-on-surface-variant, #4f5a56);
  }
  .citation-actions { display: flex; align-items: center; justify-content: flex-end; gap: .3em; }
  .citation-actions .record-link { height: 1.5em; }
  .item-status {
    display: inline-flex;
    align-items: center;
    vertical-align: middle;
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
    .claim-statuses { grid-column: 2; grid-row: 1; }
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
  a.record-link { text-decoration: none; }
  .record-link:hover {
    background: color-mix(in srgb, currentColor 12%, transparent);
  }
  .record-link grampsjs-icon { width: 16px; height: 16px; }
  .chart-controls :is(.root-control, select) { box-sizing: border-box; block-size: 2.55rem; }
  .pedigree-card-actions { display: flex; align-items: center; justify-content: space-between; gap: .5rem; margin-block-end: .75rem; }
  .pedigree-card-actions h2 { margin: 0; }
  .pedigree-panel.branch > h2 { margin-block-end: .75rem; }

  .task-summary-header, .task-row, .task-field-pair {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: .35rem .6rem;
  }
  .task-summary-header { justify-content: space-between; }
  .person-tasks { padding-inline-start: .85rem; }
  .person-tasks > .person-task-list, .person-tasks details > .person-task-list { padding-inline-start: .75rem; }
  .person-tasks strong, .task-editor label { font-size: .85em; font-weight: 600; }
  .task-row { padding-block: .12rem; }
  .task-row > button { overflow-wrap: anywhere; text-align: start; padding-inline: .25rem; }
  .task-control { display: inline-flex; align-items: center; gap: .25rem; min-width: 0; }
  .task-control grampsjs-icon { width: 16px; height: 16px; }
  .task-pill {
    position: relative;
    border: 1px solid var(--md-sys-color-outline-variant, #d5dedf);
    border-radius: 1rem;
    padding: .15rem .45rem;
    background: color-mix(in srgb, currentColor 7%, transparent);
    font-size: .85em;
  }
  .task-pill:hover { background: color-mix(in srgb, currentColor 13%, transparent); }
  .task-pill select {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
  }
  .task-control:focus-within { outline: 2px solid currentColor; outline-offset: 2px; }
  .task-custom-select, .task-custom-select::picker(select) { appearance: base-select; }
  .task-custom-select option, .task-custom-select selectedcontent {
    display: flex;
    align-items: center;
    gap: .35rem;
  }
  .task-custom-select option:hover, .task-custom-select option:checked {
    background: color-mix(in srgb, currentColor 10%, transparent);
  }
  .task-editor label { gap: .35rem; }
  .task-editor select, .task-editor textarea, .task-editor input { font-size: 1rem; font-weight: 400; }
  .task-editor dd { margin: .25rem 0 .75rem; white-space: pre-wrap; overflow-wrap: anywhere; }
  .task-editor dt { font-weight: 600; }

  .task-dialog {
    box-sizing: border-box;
    width: min(92vw, 490px);
    max-height: 90dvh;
    padding: 18px;
    overflow: auto;
    border: 1px solid var(--md-sys-color-outline-variant, #b9afa1);
    border-radius: 14px;
    background: var(--md-sys-color-surface, #fff);
    color: var(--md-sys-color-on-surface, #28251f);
    font-size: 15px;
    line-height: 1.5;
  }
  .task-dialog::backdrop { background: #0006; }
  .task-dialog-header, .task-dialog .research-form-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }
  .task-dialog-header small { color: var(--md-sys-color-on-surface-variant, #665f55); }
  .task-dialog-header button, .task-dialog .detail-action {
    font: inherit;
    padding: 5px 10px;
    color: inherit;
    background: transparent;
    border: 1px solid var(--md-sys-color-outline-variant, #b9afa1);
    border-radius: 8px;
    cursor: pointer;
  }
  .task-dialog h2 { margin: 0; font-size: 19px; }
  .task-dialog .research-form { gap: 10px; margin: 10px 0 0; }
  .task-dialog label { display: grid; gap: 4px; font-size: 12px; line-height: 1.5; }
  .task-dialog :is(input, textarea, select) {
    box-sizing: border-box;
    display: block;
    width: 100%;
    min-width: 0;
    padding: 6px 8px;
    color: var(--md-sys-color-on-surface, #28251f);
    background-color: var(--md-sys-color-surface, #fff);
    border: 1px solid var(--md-sys-color-outline-variant, #b9afa1);
    border-radius: 6px;
    font-weight: 400;
    font-family: inherit;
    font-size: 15px;
    line-height: 1.5;
  }
  .task-dialog textarea { min-height: 54px; }
  .task-dialog select {
    appearance: none;
    padding-inline-end: 28px;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23665f55' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 8px center;
    background-size: 16px;
  }
  .task-dialog .task-custom-select, .task-custom-select::picker(select) { appearance: base-select; }
  .task-dialog .task-custom-select::picker-icon { display: none; }
  .task-custom-select::picker(select) {
    margin-top: 3px;
    border: 1px solid var(--md-sys-color-outline-variant, #b9afa1);
    border-radius: 8px;
    background: var(--md-sys-color-surface, #fff);
    color: inherit;
    padding: 3px;
    box-shadow: 0 4px 14px #0002;
  }
  .task-custom-select option { min-height: 32px; padding: 4px 8px; }
  .task-dialog .task-control { position: relative; }
  .task-dialog .task-control > grampsjs-icon {
    position: absolute;
    inset-inline-start: 8px;
    pointer-events: none;
  }
  .task-dialog .task-control > grampsjs-icon + select { padding-inline-start: 29px; }
  .task-dialog .task-field-pair { align-items: flex-end; gap: 12px; }
  .task-dialog .task-field-pair label { min-width: min(135px, 100%); }
  .task-editor > .task-field-pair { margin-block: 10px; }
  .task-dialog .task-primary {
    background: var(--md-sys-color-primary, #594538);
    color: var(--md-sys-color-on-primary, #fff);
    border-color: transparent;
  }
  .checklist-item .claim-statuses { display: flex; align-items: center; align-self: start; gap: 7px; }
  .event-task-add {
    display: inline-grid;
    place-items: center;
    inline-size: 32px;
    block-size: 28px;
    padding: 0;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--md-sys-color-on-surface-variant, #665f55);
    cursor: pointer;
  }
  .event-task-add:is(:hover, :focus-visible) { background: color-mix(in srgb, currentColor 10%, transparent); }
  .add-task-icon { width: 18px; height: 18px; }
  .event-tasks, .event-citations { margin-block: .35rem; }
  .event-tasks .person-task-list, .event-citations .citation-list { margin-inline-start: .85rem; border-inline-start: 2px solid var(--md-sys-color-outline-variant, #ddd5c9); padding-inline-start: 10px; }
  .task-row > button {
    border: 0;
    background: transparent;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .task-disclosure-icon {
    width: 7px;
    height: 7px;
    margin-inline: auto 5px;
    border: solid currentColor;
    border-width: 0 1px 1px 0;
    transform: rotate(45deg);
  }
  .task-summary-toggle[aria-expanded="true"] .task-disclosure-icon,
  .person-tasks details[open] .task-disclosure-icon { transform: rotate(225deg); }
  .task-summary-toggle { flex: 1; }
  .person-tasks details summary { width: 100%; }
  .task-native-link {
    font: inherit;
    color: inherit;
    text-decoration: underline;
    background: none;
    border: 0;
    padding: 0;
    cursor: pointer;
  }
  .task-count { border-radius: 20px; padding: 2px 7px; font-size: .8em; background: color-mix(in srgb, currentColor 8%, transparent); }
  .person-tasks details { margin-top: 9px; border-top: 1px solid var(--md-sys-color-outline-variant, #ddd5c9); }
  @media (forced-colors: active) {
    .task-dialog select, .task-dialog .task-custom-select { appearance: auto; background-image: none; }
  }

  #selected-checklist { scroll-margin-block-start: 5rem; }
  #selected-checklist:focus { outline: none; }
  .next-step {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: .25rem .65rem;
    background: color-mix(in srgb, var(--md-sys-color-primary, #594538) 7%, transparent);
    border-radius: 4px;
    padding: .35rem .6rem;
    margin-block: .55rem;
  }
  .next-step p { margin: 0; }
  .next-step-label {
    border-radius: 999px;
    padding: .12rem .5rem;
    background: var(--md-sys-color-secondary-container, #e9e1d8);
    color: var(--md-sys-color-on-secondary-container, #33291f);
    font-size: .8em;
    white-space: nowrap;
  }
  .next-step-actions { display: flex; gap: .25rem; }
  .detail-summary { font-weight: 600; }
  .task-additional-fields > label, .task-additional-fields > .task-field-pair { margin-block: .5rem; }
  .event-disclosure {
    display: inline-flex;
    align-items: center;
    gap: .4em;
    border-radius: 5px;
    padding: .15em .35em .15em 0;
    list-style: none;
    font-size: .85em;
    font-weight: 600;
    cursor: pointer;
  }
  .event-disclosure::-webkit-details-marker { display: none; }
  .event-disclosure:hover { background: color-mix(in srgb, currentColor 8%, transparent); }
  .event-disclosure grampsjs-icon { width: 16px; height: 16px; }
  .event-disclosure-chevron { color: var(--md-sys-color-primary, #594538); }
  details[open] > .event-disclosure .event-disclosure-chevron { transform: rotate(90deg); }
  .claim-status, .review-trigger { position: relative; }
  .claim-status::after, .review-trigger::after {
    content: '';
    position: absolute;
    inset: 50% auto auto 50%;
    width: max(100%, 24px);
    height: max(100%, 24px);
    transform: translate(-50%, -50%);
  }
  @media (max-width: 520px) {
    .branch-rows { min-width: 0 !important; }
    .branch-generation .chart-track { display: flex; flex-direction: column; }
    .branch-generation .generation-label { position: static; }
    .branch-generation .cell { width: 100%; }
    .checklist-item .claim-statuses { flex-wrap: wrap; justify-content: flex-end; }
  }
`;var k5="Research Tracker",q1="research-progress-overview",X5="/plugin/research-progress/overview",w5=5,b5=Array.from({length:15},(r,C)=>C+1),J1=7,v1=8,X="Beyond known parents",h5="Vitals unassessed",O5={missing:"Parent not recorded",unavailable:"Details unavailable",review:"Parent link needs review"},g5={missing:{label:"Missing",icon:G2},recorded:{label:"Needs citation",icon:C5},cited:{label:"Citation with media",icon:W2},unavailable:{label:"Details unavailable",icon:F1},review:{label:"Needs review",icon:D2},excluded:{label:"Does not apply",icon:J2}},X1={Done:"\u2713","Vitals missing":"","Needs citation":"","Vitals cited":"","Needs review":"!","Unresolved parent":"?"},Y5={person:R2,family:F2,event:E2,citation:B1,task:T1},Y1=n`<svg class="add-task-icon" aria-hidden="true" viewBox="0 0 24 24"
  fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
  <path d="m3 6 2 2 3-4m-5 11 2 2 3-4m3-7h9m-9 9h3m4 3h5m-2.5-2.5v5"></path>
</svg>`,V2=new WeakSet;function f5(r){if(r.key!=="Enter"||!(r.ctrlKey||r.metaKey)||r.altKey||r.shiftKey||r.isComposing)return;r.preventDefault();let C=r.currentTarget,H=C.querySelector('button[type="submit"]');if(!(r.repeat||!H||H.disabled)){V2.add(C);try{C.requestSubmit(H)}finally{V2.delete(C)}}}var x1={verified:{label:"Verified",icon:d1},contradicted:{label:"Contradicted",icon:Q2},uncertain:{label:"Uncertain",icon:R1}},C2={verified:"Supports",contradicted:"Contradicts",uncertain:"Inconclusive"},s1=(r,C,H)=>JSON.stringify([C?.handle,r.handle,H]);function e2(r){return(r.primary_name?.surname_list??[]).map(H=>[H.prefix,H.surname,H.connector].filter(Boolean).join(" ").trim()).filter(Boolean).join(" ")||r.profile?.name_surname?.trim()||""}function y5(r){return(r.primary_name?.first_name||r.profile?.name_given)?.split(",").map(H=>H.trim()).filter(Boolean).join(" ")||""}function O(r){let{primary_name:C,profile:H}=r,V=y5(r),L=e2(r),M=C?.suffix?.trim()||H?.name_suffix?.trim();return[V,L,M].filter(Boolean).join(" ")||H?.name_display||r.gramps_id||"Unnamed person"}function Y(r){return e2(r)||r.gramps_id}function C3(r){if(!r)return"Search for a person";let C=O(r),H=r.profile?.birth?.date?.match(/\b\d{4}\b/g)??[],V=[...new Set(H)].join("\u2013");return V?`${C} (${V})`:C}function _(){let r=new URL(window.location.href);return r.pathname.replace(/\/$/,"")===X5?r:null}function H3(r){let C=r.searchParams,H=Number(C.get("generations")),V=C.get("line"),L=C.get("selected");return{rootId:C.get("root")||"",depth:b5.includes(H)?H:w5,branchKey:V==="all"||/^[01]{1,2}$/.test(V)?V:"",selectedKey:/^[01]{0,15}$/.test(L)?L:null,rangeKey:C.get("range")||"",rangePage:Number(C.get("rangePage"))||1}}function V3(r){return r.items.find(C=>C.state==="missing")??r.items.find(C=>C.state==="recorded")??r.items.find(C=>C.review||C.missingPlace||C.proxy||["review","unavailable"].includes(C.state))}function L3(r,C){if(!r)return"";let H=r.label.toLowerCase(),V=C?.get(r.spouseHandle);if(r.state==="missing"&&V)return`Look for a ${H} record for the union with ${O(V)}.`;if(r.state==="missing")return`Look for a ${H} record.`;if(r.state==="recorded"){let L=r.proxy?r.event.type.toLowerCase():H;return r.event?.citation_list?.length?`Attach media to a citation for ${L}.`:`Find or attach a citation with media for ${L}.`}return r.review?`Review the differing ${H} entries.`:r.missingPlace?`Find the place for the ${H} event.`:r.state==="review"&&r.reason?r.reason:`Review the available ${H} evidence.`}var N=new WeakMap;function L2(r,C,H,V=!1){customElements.get("grampsjs-object-preview")&&window.dispatchEvent(new CustomEvent("object:preview-show",{detail:{objectType:C,grampsId:H,anchorRect:r.getBoundingClientRect(),pinned:V}}))}function H2(){window.dispatchEvent(new CustomEvent("object:preview-hide"))}function M3(r,C,H){if(!r.isPrimary)return;let V=r.currentTarget;if(Z1(r),N.delete(V),r.pointerType!=="touch"||!customElements.get("grampsjs-object-preview"))return;let L={pointerId:r.pointerId,x:r.clientX,y:r.clientY,opened:!1};L.timer=setTimeout(()=>{V.isConnected&&(L.opened=!0,L2(V,C,H,!0))},500),N.set(V,L)}function Z1(r){let C=N.get(r.currentTarget);C?.pointerId===r.pointerId&&clearTimeout(C.timer)}var M2=class extends P{static styles=S5;static properties={appState:{attribute:!1},active:{type:Boolean},rootId:{state:!0},rootPerson:{state:!0},depth:{state:!0},result:{state:!0},loading:{state:!0},problem:{state:!0},branchKey:{state:!0},rangeKey:{state:!0},rangePage:{state:!0},selected:{state:!0},evidence:{state:!0},spouses:{state:!0},evidenceProblem:{state:!0},completionWrite:{state:!0},completionProblem:{state:!0},citationRefresh:{state:!0},citationRefreshProblem:{state:!0}};constructor(){super(),this.rootId="",this.depth=w5,this.branchKey="",this.rangeKey="",this.rangePage=1,this.themeObserver=new MutationObserver(()=>this.syncTheme()),this.restoreHistory=()=>{this.active&&_()&&this.restoreView()},this.refresh=C=>{C.detail?.researchProgress!==this&&(this.active&&_()?this.restoreView({reload:!0}):this.reloadOnReturn=!0)}}syncTheme(){this.toggleAttribute("data-dark-theme",document.documentElement.dataset.theme==="dark")}connectedCallback(){super.connectedCallback(),this.syncTheme(),this.themeObserver.observe(document.documentElement,{attributes:!0,attributeFilter:["data-theme"]}),window.addEventListener("db:changed",this.refresh),window.addEventListener("popstate",this.restoreHistory)}disconnectedCallback(){super.disconnectedCallback(),this.themeObserver.disconnect(),window.removeEventListener("db:changed",this.refresh),window.removeEventListener("popstate",this.restoreHistory),this.hidePersonPreview(),this.result=void 0,this.request=void 0,this.loading=!1,this.selected=void 0,this.evidence=void 0,this.spouses=void 0}updated(C){if(this.claimPanel){let t=this.renderRoot.querySelector(".claim-review-dialog");t&&!t.open&&t.showModal()}if(this.actionPanel){let t=this.renderRoot.querySelector(".research-task-dialog");t&&!t.open&&t.showModal(),t&&this.actionPanel.focusHeading&&(this.actionPanel.focusHeading=!1,t.querySelector("h2")?.focus())}let H=C.get("appState"),V=H?.dbInfo?.database?.id!==this.appState?.dbInfo?.database?.id,L=H?.permissions?.canViewPrivate!==this.appState?.permissions?.canViewPrivate,M=H?.auth?.claims?.sub!==this.appState?.auth?.claims?.sub;C.has("appState")&&this.personTasksPanel?.app!==this.appState&&(this.personTasksPanel=void 0,this.actionPanel=void 0,this.active&&!V&&!L&&!M&&this.selected?.person&&this.appState?.permissions?.canViewPrivate&&this.openPersonTasks(this.selected.person,!1));let e=!this.rootId&&!!this.appState?.settings?.homePerson;C.has("active")&&!this.active&&(this.hidePersonPreview(),H2(),this.claimPanel=void 0,this.actionPanel=void 0,this.personTasksPanel=void 0),C.has("appState")&&(V||L||M||!this.appState?.apiGet)&&(this.hidePersonPreview(),this.result=void 0,this.request=void 0,this.loading=!1,this.selected=void 0,this.claimPanel=void 0,this.actionPanel=void 0,this.personTasksPanel=void 0,this.evidence=void 0,this.spouses=void 0,this.problem="",this.branchKey="",this.rootId="",this.rootPerson=void 0,this.renderRoot.querySelector("grampsjs-form-select-object")?.reset()),this.active&&this.appState?.apiGet&&(C.has("active")||C.has("appState")&&(V||L||M||e||!H?.apiGet))&&this.restoreView()}writeView({rootId:C=this.rootId,depth:H=this.depth,branchKey:V=this.branchKey,selectedKey:L=this.selected?.key,rangeKey:M=this.rangeKey,rangePage:e=this.rangePage}={},{replace:t=!1}={}){let i=_();if(!i||!this.active)return;let a=i.href;for(let[A,o]of[["root",C||null],["generations",H],["line",V||null],["selected",L],["range",M||null],["rangePage",M&&e>1?e:null]])o==null?i.searchParams.delete(A):i.searchParams.set(A,o);if(i.href!==a){let{history:A}=window;t?A.replaceState(A.state,"",i):A.pushState(A.state,"",i)}}async restoreView({reload:C=!1}={}){let H=_();if(!H||!this.active||!this.appState?.apiGet)return;let V=H3(H),L=V.rootId||this.appState.settings?.homePerson;if(!L){this.depth=V.depth;return}if(C||this.reloadOnReturn||!this.result||this.rootId!==L||this.depth!==V.depth){this.reloadOnReturn=!1,this.rootId=L,this.depth=V.depth,this.rootPerson?.gramps_id!==L&&(this.rootPerson=void 0),await this.load(()=>{window.location.href===H.href&&this.active&&this.applyView(V)});return}let M=this.selected;this.applyView(V),M&&M===this.selected&&this.result.checklists&&M.person&&this.appState.permissions?.canViewPrivate&&!this.personTasksPanel&&this.openPersonTasks(M.person,!1)}applyView(C){let{rows:H}=this.result,V=C.depth>J1,L=V?"all":H[Math.min(2,H.length-1)].find(o=>o.person)?.key??"",M=C.branchKey==="all"?V:C.branchKey&&H[C.branchKey.length]?.some(o=>o.key===C.branchKey&&o.person);this.branchKey=M?C.branchKey:L;let e=V&&/^(\d{1,2}):(\d{1,5})$/.exec(C.rangeKey),t=e&&H[Number(e[1])],i=t&&this.summarize(t,Number(e[1])),a=i&&i.segments.find(o=>o.start===Number(e[2]));this.rangeKey=a?.size>1&&a.members.length?`${i.generation}:${a.start}`:"",this.rangePage=this.rangeKey&&Number.isInteger(C.rangePage)?Math.max(1,Math.min(C.rangePage,Math.ceil(a.members.length/v1))):1;let A=C.selectedKey==null?void 0:H[C.selectedKey.length]?.find(o=>o.key===C.selectedKey);A!==this.selected&&(A?(this.select(A,{writeHistory:!1}),A.person&&this.updateComplete?.then(()=>{this.selected===A&&this.viewChecklist()})):(this.selected=void 0,this.claimPanel=void 0,this.actionPanel=void 0,this.personTasksPanel=void 0,this.evidence=void 0,this.spouses=void 0)),this.writeView({},{replace:!0})}async load(C){this.hidePersonPreview();let H=Symbol();this.request=H,this.loading=!0,this.problem="",this.selected=void 0,this.evidence=void 0,this.spouses=void 0,this.branchKey="",this.result=void 0;try{let V=this.appState.apiGet,L=await _1(e=>{if(this.request!==H)throw new Error("The chart request was replaced.");return V(e)},this.rootId,this.depth,{allowLivingEstimate:this.appState.permissions?.canViewPrivate,onVitals:e=>{this.request!==H||!_()||(this.result=e,this.selected?.person&&this.loadSelection(this.selected,this.selectionRequest))},onPedigree:e=>{this.request===H&&(this.result=e,this.rootPerson=e.root,C?.())}});if(this.request!==H)return!1;if(!_())return this.result=void 0,this.selected=void 0,!1;let M=!!this.result?.checklists;return this.result=L,this.rootPerson=L?.root,L||(this.problem="No visible person matches that Gramps ID."),!M&&this.selected?.person&&this.loadSelection(this.selected,this.selectionRequest),!!L}catch{this.request===H&&(this.problem=this.result?"Vital records and citations could not load. Try refreshing.":"The chart could not load. Try refreshing.")}finally{this.request===H&&(this.loading=!1)}return!1}chooseRoot(C){C.stopPropagation(),this.setRoot(C.detail.objects[0]?.object)}setRoot(C){C?.gramps_id&&(this.rootPerson=C,this.writeView({rootId:C.gramps_id,branchKey:"",selectedKey:null,rangeKey:"",rangePage:1}),this.restoreView())}async selectOverview(C){let{rows:H}=this.result,V=Math.min(2,H.length-1),L=C.key.slice(0,V);if(L){let A=H[V].filter(l=>l.person&&l.key.startsWith(L)),p=C.person&&A.find(l=>Y(l.person).toLowerCase()===Y(C.person).toLowerCase())||A.find(l=>l.key===this.branchKey)||A[0];p?this.branchKey=p.key:C.person&&L.length<V&&(this.branchKey=L)}if(this.select(C),await this.updateComplete,this.selected!==C)return;let M=this.renderRoot?.querySelector(".branch-scroll"),e=M?.querySelector('.cell[aria-pressed="true"]');if(!e)return;let{left:t,right:i}=e.getBoundingClientRect(),a=M.getBoundingClientRect();t<a.left?M.scrollLeft+=t-a.left:i>a.right&&(M.scrollLeft+=Math.min(t-a.left,i-a.right))}async select(C,{writeHistory:H=!0}={}){let V=this.selectionRequest={};this.claimPanel=void 0,this.reviewStatuses=new Map,this.actionPanel=void 0,this.personTasksPanel=void 0,this.selected=C,this.citationRefreshProblem=void 0,this.taskWriteProblem=void 0,H&&this.writeView(),this.completionProblem=void 0,this.evidence=void 0,this.spouses=void 0,this.evidenceProblem=!1,C.person&&this.result?.checklists&&await this.loadSelection(C,V)}async loadSelection(C,H){let V=this.result,{items:L}=V.checklists.get(C.person.handle),M=this.reviewStatuses,e=this.appState;if(e.permissions?.canViewPrivate){this.openPersonTasks(C.person,!1);let a=[...L,...this.residenceEvents(C.person).map(A=>({event:A}))].flatMap(A=>A.family?[A]:[A,...(A.alternatives??[]).map(o=>({event:o,alternatives:[A.event,...A.alternatives.filter(p=>p!==o)]}))]);Promise.allSettled(a.map(async({event:A,family:o,alternatives:p})=>{let l=o??A;if(!A)return;let d=o?"families":"events",v=await G1(e.apiGet,`/api/${d}/${encodeURIComponent(l.handle)}`);if(!v.size||this.selected!==C||this.result!==V||this.selectionRequest!==H)return;let s=async x=>{let Z=x?s1(A,o,x):l,c=await U1(A,o,p,e.apiGet,x),S=await Q1(e.apiGet,c,v);S&&this.selected===C&&this.result===V&&this.selectionRequest===H&&!M.has(Z)&&(M.set(Z,this.reviewStatus(S,c)),this.requestUpdate())};await Promise.allSettled([s(),...(A.citation_list??[]).filter(x=>V.citations.has(x)).map(s)])}))}let[t,i]=await Promise.allSettled([e5(e.apiGet,L,V.citations),r5(e.apiGet,L)]);this.selected!==C||this.result!==V||this.selectionRequest!==H||(t.status==="fulfilled"?this.evidence=t.value:this.evidenceProblem=!0,i.status==="fulfilled"&&(this.spouses=i.value))}async refreshCitations(){let C=this.selected,H=this.appState,V=this.result;if(!C?.person||this.citationRefresh)return;let L={};this.citationRefresh=L,this.citationRefreshProblem=void 0;try{let M=await _1(H.apiGet,C.person.gramps_id,0,{allowLivingEstimate:H.permissions?.canViewPrivate});if(this.selected!==C||this.appState!==H||this.result!==V)return;if(!M||M.root.handle!==C.person.handle)throw new Error("Person unavailable");for(let[e,t]of M.events)V.events.set(e,t);for(let e of M.events.values())for(let t of e.citation_list??[])V.citations.delete(t);for(let[e,t]of M.citations)V.citations.set(e,t);for(let[e,t]of M.families)V.families.set(e,t);V.checklists.set(M.root.handle,M.checklists.get(M.root.handle));for(let e of V.rows)for(let t of e)t.person?.handle===M.root.handle&&(t.person=M.root);V.root.handle===M.root.handle&&(this.rootPerson=V.root=M.root),await this.select(C,{writeHistory:!1})}catch{this.selected===C&&this.appState===H&&this.result===V&&(this.citationRefreshProblem=!0)}finally{this.citationRefresh===L&&(this.citationRefresh=void 0)}}async toggleDone(C){let H=this.appState;if(this.completionWrite||!this.canMarkDone)return;let V=H.dbInfo?.database?.id;this.completionWrite=!0,this.completionProblem=void 0;try{let L=await o5(H,C.handle,!T(C));if(V!==this.appState?.dbInfo?.database?.id)return;for(let M of this.result?.rows.flat()??[])M.person?.handle===C.handle&&(M.person.attribute_list=L);window.dispatchEvent(new CustomEvent("db:changed",{detail:{researchProgress:this}}))}catch{V===this.appState?.dbInfo?.database?.id&&(this.completionProblem={handle:C.handle})}finally{this.completionWrite=void 0}}get canMarkDone(){return this.appState?.permissions?.canEdit&&this.appState.permissions.canViewPrivate&&this.appState.apiPut}showPersonPreview(C,H){window.matchMedia("(hover: none)").matches||(this.previewAnchor=C,window.dispatchEvent(new CustomEvent("object:preview-show",{detail:{objectType:"person",grampsId:H,anchorRect:C.getBoundingClientRect(),chart:!0}})))}hidePersonPreview(C=this.previewAnchor){!C||C!==this.previewAnchor||(this.previewAnchor=void 0,window.dispatchEvent(new CustomEvent("object:preview-hide")))}link(C,H,V){if(!H?.gramps_id)return m;let L=`${C}/${encodeURIComponent(H.gramps_id)}`,M=["citation","event","family","person"].includes(C);return n`
      <a href=${`/${L}`} class=${C==="task"?"task-native-link":"record-link"} aria-label=${V} title=${V}
        @pointerenter=${M?e=>{e.pointerType==="mouse"&&L2(e.currentTarget,C,H.gramps_id)}:m}
        @pointerleave=${M?e=>{e.pointerType==="mouse"&&H2()}:m}
        @focus=${M?e=>{e.currentTarget.matches(":focus-visible")&&L2(e.currentTarget,C,H.gramps_id)}:m}
        @blur=${M?H2:m}
        @pointerdown=${M?e=>M3(e,C,H.gramps_id):m}
        @pointermove=${M?e=>{let t=N.get(e.currentTarget);t&&Math.hypot(e.clientX-t.x,e.clientY-t.y)>10&&Z1(e)}:m}
        @pointerup=${M?Z1:m}
        @pointercancel=${M?Z1:m}
        @contextmenu=${M?e=>{N.has(e.currentTarget)&&e.preventDefault()}:m}
        @click=${e=>{let t=e.currentTarget,i=N.get(t)?.opened;if(N.delete(t),i&&e.detail!==0){e.preventDefault();return}e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||(e.preventDefault(),this.dispatchEvent(new CustomEvent("nav",{detail:{path:L},bubbles:!0,composed:!0})))}}>
        ${C==="task"?V:n`<grampsjs-icon .path=${Y5[C]} color="currentColor" aria-hidden="true"></grampsjs-icon>`}
      </a>
    `}render(){return this.active?n`
      <main>
        <header class="chart-header">
          <h1>${k5}</h1>
          <div class="chart-controls">
            <div class="root-picker">
              <span id="root-person-label">Root person</span>
              <button type="button" class="root-control" aria-labelledby="root-person-label root-person-value"
                aria-haspopup="dialog" ?disabled=${!this.appState?.apiGet}
                @click=${()=>this.renderRoot.querySelector("grampsjs-form-select-object")?.open()}>
                <span id="root-person-value">${C3(this.rootPerson)}</span>
                <grampsjs-icon .path=${j2} color="currentColor" aria-hidden="true"></grampsjs-icon>
              </button>
              <grampsjs-form-select-object objectType="person" hideButton .appState=${this.appState}
                @select-object:changed=${this.chooseRoot}></grampsjs-form-select-object>
            </div>
            <label>Generations <select @change=${C=>{let H=Number(C.target.value);this.writeView({depth:H,branchKey:"",selectedKey:null,rangeKey:"",rangePage:1}),this.restoreView()}}>
              ${b5.map(C=>n`<option .value=${String(C)} ?selected=${this.depth===C}>${C}</option>`)}
            </select></label>
          </div>
        </header>
        ${this.result?n`<dialog class="task-dialog legend-dialog" aria-labelledby="legend-heading">
          <header class="task-dialog-header">
            <h2 id="legend-heading">Chart legend</h2>
            <button type="button" aria-label="Close legend" @click=${C=>C.currentTarget.closest("dialog").close()}>×</button>
          </header>
          ${this.renderLegend(this.depth>J1)}
        </dialog>`:m}
        ${this.loading?n`<p role="status">${this.result?this.result.checklists?"Checking living status\u2026":"Loading vital records and citations\u2026":"Loading ancestors\u2026"}</p>`:m}
        ${this.problem?n`<p role="alert">${this.problem}</p>`:m}
        ${this.result?this.renderChart():m}
        ${this.selected?this.renderSelection():m}
      </main>
    `:m}renderLegendControl(){return n`<div class="pedigree-card-actions">
      <h2>Pedigree overview</h2>
      <button type="button" class="record-link legend-control" aria-haspopup="dialog" aria-label="Legend" title="Chart legend"
              @click=${()=>this.renderRoot.querySelector(".legend-dialog")?.showModal()}>
              <grampsjs-icon .path=${F1} color="currentColor" aria-hidden="true"></grampsjs-icon>
            </button>
    </div>`}renderChart(){let{rows:C}=this.result,H=C.length-1;if(H>J1)return this.renderDeepOverview(C);let V=Math.min(H,2),L=H>5,M=2**H*(L?3:8)+44,e=C[V].filter(a=>a.person),t=this.branchKey||e[0]?.key||"",i=C.slice(t.length).map(a=>a.filter(A=>A.key.startsWith(t)));return n`
      <section class="pedigree-panel" aria-label="Pedigree overview">
        ${this.renderLegendControl()}
        <div class="chart-scroll" role="region" aria-label="Ancestor chart" tabindex="0"
          @scroll=${()=>this.hidePersonPreview()}>
          <div class="chart" ?data-dense=${L} style=${`min-width: ${M}px`}>
            ${e.length?n`<div class="chart-row" style="grid-row:1">
              <span class="generation-label">Line</span>
              <div class="chart-track" style=${`--columns:${2**V}`}>
                ${e.map(a=>n`
                  <button type="button" class="branch-button" style=${`grid-column:${this.column(a.key)}`}
                    aria-pressed=${a.key===t} title=${O(a.person)}
                    @click=${()=>{this.hidePersonPreview(),this.branchKey=a.key,this.select(a)}}>${Y(a.person)}</button>
                `)}
              </div>
            </div>`:m}
            ${C.map((a,A)=>n`<div class="chart-row"
              style=${`grid-row:${H-A+(e.length?2:1)}`}>
              <span class="generation-label">${A?`Gen. ${A}`:"Root"}</span>
              <div class="chart-track" style=${`--columns:${2**A}`}>
                ${a.map(o=>this.cell(o,A===H?"square":"overview",{column:this.column(o.key),branchTone:t&&A>=V?o.key.startsWith(t)?"active":"muted":m}))}
              </div>
            </div>`)}
          </div>
        </div>
      </section>
      ${this.renderBranch(C,t,i)}
    `}band(C){return C.person?T(C.person)?"Done":this.result.checklists?.get(C.person.handle)?.band??h5:"Unresolved parent"}summarize(C,H){return u5(C,H,this.branchKey,V=>this.band(V))}chooseLine(C){this.writeView({branchKey:C,selectedKey:null,rangeKey:"",rangePage:1}),this.restoreView()}chooseSegment(C,H){H.size===1?(this.rangeKey="",this.rangePage=1,this.select(H.members[0])):(this.writeView({rangeKey:`${C}:${H.start}`,selectedKey:null,rangePage:1}),this.restoreView())}renderDeepOverview(C){let H=C[2].filter(M=>M.person),V=C.map((M,e)=>this.summarize(M,e)).reverse(),L;return n`
      <section class="pedigree-panel" aria-label="Pedigree overview">
        ${this.renderLegendControl()}
        <div class="deep-lines" aria-label="Filter pedigree by line">
          <button type="button" class="branch-button" aria-pressed=${this.branchKey==="all"}
            @click=${()=>this.chooseLine("all")}>Whole tree</button>
          ${H.map(M=>n`
            <button type="button" class="branch-button" aria-pressed=${this.branchKey===M.key}
              title=${O(M.person)} @click=${()=>this.chooseLine(M.key)}>${Y(M.person)}</button>
          `)}
        </div>
        <div class="deep-chart">
          ${V.map(({generation:M,positions:e,identified:t,segments:i})=>n`
            <div class="deep-row">
              <span class="generation-label">${M?`Gen. ${M}`:"Root"}</span>
              <div class="chart-track" style=${`--columns:${i.length}`}>
                ${i.map(a=>{let A=`${M}:${a.start}`,o=a.size===1,p=a.members[0],l=o?p&&this.selected===p:this.rangeKey===A;l&&!o&&(L={generation:M,segment:a});let d=this.segmentDescription(a);return a.members.length?n`
                    <button type="button" class="deep-segment" aria-pressed=${!!l}
                      aria-label=${`Gen. ${M}. ${d}`} title=${d}
                      @click=${()=>this.chooseSegment(M,a)}>
                      ${[...Object.keys(X1),h5].map(v=>a.counts.get(v)?n`
                        <span data-band=${v} style=${`flex-grow:${a.counts.get(v)}`}></span>
                      `:m)}
                      ${a.size>a.members.length?n`
                        <span data-band=${X} style=${`flex-grow:${a.size-a.members.length}`}></span>
                      `:m}
                    </button>`:n`<span class="deep-segment" data-band=${X}></span>`})}
              </div>
              <span class="deep-count" aria-label=${`${t} of ${e} positions identified`}>
                ${t.toLocaleString()} / ${e.toLocaleString()}
              </span>
            </div>
          `)}
        </div>
      </section>
      ${L?this.renderRange(L):m}
    `}segmentDescription({start:C,size:H,members:V,counts:L}){if(H===1){let i=V[0];return i?.person?`${O(i.person)} \xB7 ${this.band(i)}`:"Unresolved parent"}let M=V.length-(L.get("Unresolved parent")??0),e=[...L].map(([i,a])=>`${i}: ${a}`),t=H-V.length;return t&&e.push(`${X}: ${t}`),`Positions ${(C+1).toLocaleString()}\u2013${(C+H).toLocaleString()} \xB7 ${M} identified \xB7 ${e.join(" \xB7 ")}`}renderRange({generation:C,segment:H}){let V=Math.ceil(H.members.length/v1),L=(this.rangePage-1)*v1,M=e=>{this.writeView({rangePage:e}),this.restoreView()};return n`
      <section class="pedigree-panel range-detail" aria-labelledby="range-heading">
        <h2 id="range-heading">Generation ${C}</h2>
        <p class="range-summary">${this.segmentDescription(H)}</p>
        <div class="range-members">
          ${H.members.slice(L,L+v1).map(e=>this.cell(e,"branch"))}
        </div>
        ${V>1?n`
          <div class="range-pages">
            <button type="button" class="branch-button" ?disabled=${this.rangePage===1}
              @click=${()=>M(this.rangePage-1)}>Previous</button>
            <span>Page ${this.rangePage} of ${V}</span>
            <button type="button" class="branch-button" ?disabled=${this.rangePage===V}
              @click=${()=>M(this.rangePage+1)}>Next</button>
          </div>`:m}
      </section>
    `}column(C){return(parseInt(C,2)||0)+1}renderLegend(C){return n`
      <ul class="legend" aria-label="Status legend">
        ${Object.entries(X1).map(([H,V])=>n`<li data-band=${H}>
            ${V?n`<span class="status-symbol" aria-hidden="true">${V}</span> `:m}${H}
          </li>`)}
        ${C?n`<li data-band=${X}>${X}</li>`:m}
      </ul>
    `}renderBranch(C,H,V){let L=C.slice(0,H.length+1).map((t,i)=>t.find(a=>a.key===H.slice(0,i))),M=L.at(-1),e=2**(V.length-1);return n`
      <section class="pedigree-panel branch" aria-labelledby="branch-heading">
        <h2 id="branch-heading">${H?`${Y(M.person)} line`:"Family line"}</h2>
        <nav class="branch-path" aria-label="Path from root">
          ${L.map((t,i)=>n`
            ${i?n`<span aria-hidden="true">›</span>`:m}
            ${this.cell(t,"path")}
          `)}
        </nav>
        <div class="branch-scroll" role="region" aria-label="Branch generations" tabindex="0"
          @scroll=${()=>this.hidePersonPreview()}>
          <div class="branch-rows" style=${`--columns:${e};min-width:${e*74}px`}>
            ${V.slice(1).map((t,i)=>{let a=e/2**(i+1);return n`
                <div class="branch-generation">
                  <span class="generation-label">Gen. ${H.length+i+1}</span>
                  <div class="chart-track">
                    ${t.map(A=>this.cell(A,"branch",{column:(this.column(A.key.slice(H.length))-1)*a+1,span:a}))}
                  </div>
                </div>
              `})}
          </div>
        </div>
      </section>
    `}cell(C,H,{column:V,span:L=1,branchTone:M}={}){let e=this.result.checklists?.get(C.person?.handle),t=C.person?O(C.person):C.reason||O5[C.state],i=T(C.person),a=e?[i&&"Done",e.band,e.needsReview&&e.band!=="Needs review"&&"Needs review"].filter(Boolean).join(" \xB7 "):C.person?this.band(C):C.child?`For ${O(C.child)}`:"",A=this.band(C),o=C.person?.gramps_id,p=o&&customElements.get("grampsjs-object-preview"),l=e?.needsReview&&A!=="Needs review"&&(H!=="square"||!i),d=X1[A],v=H==="overview"||H==="square",s=v&&C.person?e2(C.person)||t:"",x=s?y5(C.person):"",Z=x&&s!==t?`${[...x][0]}. ${s}`:s;return n`<button type="button" class="cell ${H}" data-band=${A}
        aria-label=${`${t}. ${a}`} title=${p?m:`${t} \xB7 ${a}`}
        aria-pressed=${this.selected===C} data-branch-tone=${M??m}
        style=${V?`grid-column:${V} / span ${L}`:m}
        @mouseenter=${p?c=>this.showPersonPreview(c.currentTarget,o):m}
        @mouseleave=${p?c=>this.hidePersonPreview(c.currentTarget):m}
        @click=${()=>v?this.selectOverview(C):this.select(C)}>
      ${d||l?n`
        <span class="cell-marks" aria-hidden="true">
          ${d?n`<span class="status-symbol">${d}</span>`:m}
          ${l?n`<span class="review-mark">!</span>`:m}
        </span>`:m}
      ${v?s?n`
          <span class="cell-name overview-name" aria-hidden="true">
            <span class="name-surname">${s}</span>
            <span class="name-short">${Z}</span>
            <span class="name-full">${t}</span>
          </span>`:m:n`<span class="cell-name">${t}</span>`}
    </button>`}viewChecklist(){this.renderRoot?.querySelector("#selected-checklist")?.focus?.()}renderSelection(){let{person:C,child:H,family:V,key:L,state:M,reason:e}=this.selected;if(!C)return n`
      <section class="detail" aria-label="Parent link">
        <h2>${O5[M]}</h2>
        <p>${e||(M==="missing"?"Look for a record that names this parent.":"Review the available parent-family records.")}</p>
        ${this.link("person",H,"Open child in Gramps")}
        ${this.link("family",V,"Open family in Gramps")}
      </section>`;let t=this.result.checklists?.get(C.handle),i=t&&V3(t),a=L3(i,this.spouses),A=i?.label.toLowerCase(),o=this.residenceEvents(C);return n`
      <section class="detail" aria-label="Vital record checklist">
        <div class="detail-heading">
          <h2 id="selected-checklist" tabindex="-1">${O(C)}</h2>
          ${this.link("person",C,"Open person in Gramps")}
          ${t?n`<div class="detail-actions">
            <button type="button" class="detail-action icon-action" ?disabled=${!!this.citationRefresh}
              @click=${this.refreshCitations}><grampsjs-icon .path=${Y2} color="currentColor" aria-hidden="true"></grampsjs-icon>${this.citationRefresh?"Refreshing citations\u2026":"Refresh citations"}</button>
            ${L&&C.gramps_id&&C.gramps_id!==this.rootId?n`<button type="button" class="detail-action" @click=${()=>this.setRoot(C)}>Set as root</button>`:m}
            ${this.canMarkDone?n`
              <button type="button" class="detail-action completion-button icon-action" aria-pressed=${T(C)}
                ?disabled=${this.completionWrite} @click=${()=>this.toggleDone(C)}>
                <grampsjs-icon .path=${d1} color="currentColor" aria-hidden="true"></grampsjs-icon>
                ${T(C)?"Person research done \xB7 Reopen":"Mark person research done"}
              </button>
            `:T(C)?n`<span class="done-label">✓ Person research done</span>`:m}
          </div>`:m}
        </div>
        ${t?n`
        ${this.citationRefreshProblem?n`<p role="alert">Citations could not be refreshed. Try again.</p>`:m}
        ${this.completionProblem?.handle===C.handle?n`<p role="alert">The research status could not be saved. Try again.</p>`:m}
        <p class="detail-summary">
          ${t.cited} of ${t.applicable} assessed vital events cited
          ${t.excluded?n`<span> · ${t.excluded} excluded</span>`:m}
        </p>
        ${a?n`<div class="next-step"><strong class="next-step-label">Next step</strong><p>${a}</p>
        <div class="next-step-actions">
        ${this.link("event",i.event,`Open ${A} event in Gramps`)}
        ${this.appState?.permissions?.canViewPrivate&&this.appState.permissions.canAdd&&this.appState.apiPost?n`<button type="button" class="record-link" aria-label="Create research task" title="Create research task"
            @click=${()=>this.newTask(C,i.event,i.state==="recorded"?`Find a ${A} citation with media`:a.replace(/\.$/,""))}>
            ${Y1}
          </button>`:m}
        </div></div>`:m}
        ${this.evidenceProblem?n`<p role="alert">Citation details could not load.</p>`:m}
        <ul class="checklist">${t.items.map(p=>this.renderItem(p))}</ul>
        <div class="optional-research">
          ${o.length?n`
            <details class="residence-research">
              <summary class="research-disclosure">
                <grampsjs-icon class="residence-disclosure-icon" .path=${n1} color="currentColor" aria-hidden="true"></grampsjs-icon>
                Residence claims <span class="task-count">${o.length}</span>
              </summary>
              <ul class="residence-list" role="list">${A1(o,p=>p.handle,p=>n`
                <li>
                  <div class="residence-claim">
                    <span class="residence-date">${p.profile?.date||p.date?.text||"Date not recorded"}</span>
                    <span class="residence-place">${p.profile?.place_name||(p.place?"Place details unavailable":"Place not recorded")}</span>
                    <span class="residence-actions">
                      <span class="residence-review">${this.renderReviewStatus(p)}
                        ${this.renderClaimReview(p,void 0,[],void 0,!0)}</span>
                      <span>${this.link("event",p,"Open residence in Gramps")}</span>
                      <span>${this.renderAddEventTask(p)}</span>
                    </span>
                  </div>
                  ${this.renderEventTasks(p)}
                </li>
              `)}</ul>
            </details>
          `:m}
          ${this.renderPersonTasks(C)}
        </div>
        ${this.renderTaskDialog(C)}
        ${this.renderClaimReviewDialog()}`:m}
      </section>
    `}residenceEvents(C){return[...new Set((C.event_ref_list??[]).map(H=>H.ref))].map(H=>this.result.events?.get(H)).filter(H=>H?.type==="Residence")}reviewStatus(C,H){let{basis:V,outcome:L,conclusion:M}=C.review;return{outcome:JSON.stringify(V)!==JSON.stringify(H.basis)?"stale":L,conclusion:M}}renderReviewStatus(C,H,V,L){if(!this.appState?.permissions?.canViewPrivate)return m;let M=L?s1(C,H,L):H??C,e=this.reviewStatuses?.get(M);if(!e)return m;let{outcome:t,conclusion:i}=e,{label:a,icon:A}=x1[t]??{label:t==="stale"?"Evidence changed":"Reviewed",icon:R1},o=[L&&C2[t]||a,i].filter(Boolean).join(": "),p=this.claimPanel,l=!!(p&&p.event===C&&p.family===H&&p.citation===L&&p.selected===this.selected&&p.app===this.appState);return n`<button type="button" class="claim-status" data-outcome=${t}
      aria-label=${`${l?"Close":"Open"} review \xB7 ${o}`} aria-expanded=${l}
      title=${t==="stale"?"Evidence changed since this review was saved. Open the review to check it.":`Review: ${o}`}
      ?disabled=${l&&p.busy}
      @click=${()=>{if(l){this.claimPanel=void 0,this.requestUpdate();return}this.openClaimReview(C,H,V,L)}}>
      <grampsjs-icon .path=${A} color="currentColor" aria-hidden="true"></grampsjs-icon>
    </button>`}renderItemStatus(C,H=g5[C].label){return n`<span class="item-status" data-state=${C}>
      <grampsjs-icon .path=${g5[C].icon} color="currentColor" aria-hidden="true"></grampsjs-icon>
      ${H}
    </span>`}renderEvent(C,H,V=!0,L=!1){let M=C.profile?.date||C.date?.text||"Date not recorded",e=C.profile?.place_name||(C.place?"Place details unavailable":""),t=L?this.renderItemStatus("review",`${M} \xB7 ${e||"Place not recorded"}`):e?n`<span>${M} · ${e}</span>`:n`<span>${M} ·</span>${this.renderItemStatus("review","Place not recorded")}`;return n`<div class="event-facts">
      ${t}
      ${this.link("event",C,H)}
      ${V?this.renderAddEventTask(C):m}
    </div>`}visibleTaskEvents(C){let H=(C.event_ref_list??[]).map(({ref:V})=>V);for(let V of C.family_list??[])for(let{ref:L}of this.result?.families?.get(V)?.event_ref_list??[])H.push(L);return[...new Set(H)].map(V=>this.result?.events?.get(V)).filter(Boolean)}async openPersonTasks(C,H=!0,V=!1){let L={app:this.appState,selected:this.selected,expanded:H,entries:V?this.taskEntries():void 0};this.personTasksPanel=L,this.requestUpdate();try{let M=await c5(L.app.apiGet),e=new Map(this.visibleTaskEvents(C).map(t=>[t.handle,t]));L.entries=L5(M,C,e)}catch(M){L.problem=M.message}this.personTasksPanel===L&&this.requestUpdate()}newTask(C,H,V=""){let L=crypto.randomUUID(),M=H?["event-task",C.handle,H.handle,L]:["person-task",C.handle,L];this.openResearchAction(M,"",void 0,V)}taskEntries(){let C=this.personTasksPanel;return C&&this.appState?.permissions?.canViewPrivate&&C.selected===this.selected&&C.app===this.appState?C.entries??[]:[]}renderTaskRow(C){let{parts:H,title:V,status:L,priority:M}=C,e=this.appState.permissions.canEdit&&this.appState.apiPut;return n`<li class="task-row">
      <button type="button" class="detail-action" @click=${()=>this.openResearchAction(H,V,C.source)}> ${V}</button>
      ${Object.entries({status:L,priority:M}).map(([t,i])=>j1(t,i,{title:V,row:!0,disabled:!e,change:a=>this.quickTaskChange(C,t,a)}))}
    </li>`}async quickTaskChange(C,H,V){let L=V.currentTarget,M=L.value,{appState:e,selected:t}=this,i=()=>this.active&&this.isConnected&&this.selected===t&&this.appState===e;if(this.taskWriteBusy||!e.permissions.canEdit||!e.apiPut){L.value=C[H];return}this.taskWriteBusy=!0,this.taskWriteProblem="";try{let a={...await l1(C.parts,C.title),handle:C.source.handle},A=this.actionPanel?.saved?.source.handle===a.handle?this.actionPanel.saved:await J(e.apiGet,a);if(!A||A[H]!==C[H])throw new Error("This task changed in Gramps. Reload the tasks and try again.");let o=await K1(e,a,{[H]:M},A,i);if(!o||!i())return;Object.assign(C,{[H]:o[H]});let p=this.taskEntries().find(l=>l.source.handle===a.handle);if(p&&(p[H]=o[H]),this.actionPanel?.saved?.source.handle===a.handle&&(this.actionPanel.saved=o),this.requestUpdate(),t?.person&&this.openPersonTasks(t.person,this.personTasksPanel?.expanded,!0),await this.updateComplete,!L.isConnected&&i()){let l=M==="Done"?".person-tasks summary":".task-summary-toggle";(this.renderRoot.querySelector(l)??this.renderRoot.querySelector(".task-summary-toggle"))?.focus()}}catch(a){i()&&(L.value=C[H],this.taskWriteProblem=a.message)}finally{this.taskWriteBusy=!1,this.requestUpdate()}}renderPersonTasks(C){if(!this.appState?.permissions?.canViewPrivate)return m;let H=this.personTasksPanel,V=this.taskEntries(),L=V.filter(t=>t.status!=="Done"),M=V.filter(t=>t.status==="Done"),e=t=>{let i=new Map;for(let a of t){let A=a.event?.handle??a.group;i.has(A)||i.set(A,[]),i.get(A).push(a)}return[...i.values()].map(a=>n`
        <strong>${a[0].event?this.taskEventLabel(a[0].event):a[0].group}</strong>
        <ul class="person-task-list">${A1(a,A=>A.source.handle,A=>this.renderTaskRow(A))}</ul>`)};return n`
      <div class="task-summary-header">
        <button type="button" class="research-disclosure task-summary-toggle" aria-expanded=${!!H?.expanded}
          @click=${()=>{if(!H)return this.openPersonTasks(C);H.expanded=!H.expanded,this.requestUpdate()}}>
          All tasks for this person <span class="task-count">${L.length} active ${L.length===1?"task":"tasks"}</span><span class="task-disclosure-icon" aria-hidden="true"></span>
        </button>
        ${this.appState.permissions.canAdd&&this.appState.apiPost?n`
          <button type="button" class="detail-action icon-action" @click=${()=>this.newTask(C)}>
            ${Y1}
            Add task
          </button>`:m}
      </div>
      ${this.taskWriteProblem?n`<p role="alert">${this.taskWriteProblem}
        <button type="button" @click=${()=>this.openPersonTasks(C)}>Reload tasks</button></p>`:m}
      ${H?.expanded?n`<section class="person-tasks" aria-label="Research tasks">
        ${H.problem?n`<p role="alert">${H.problem}
          <button type="button" @click=${()=>this.openPersonTasks(C)}>Retry</button></p>`:H.entries?L.length?e(L):n`<p>No active tasks</p>`:n`<p role="status">Loading tasks…</p>`}
        <details><summary class="research-disclosure"><grampsjs-icon .path=${d1} color="currentColor" aria-hidden="true"></grampsjs-icon>Completed <span class="task-count">${M.length}</span><span class="task-disclosure-icon" aria-hidden="true"></span></summary>${e(M)}</details>
      </section>`:m}`}taskAttachmentGroups(C){let H=new Map;for(let V of this.visibleTaskEvents(C))/^(attribute|change|gramps id|reference number)$/i.test(V.type)||(H.has(V.type)||H.set(V.type,[]),H.get(V.type).push(V));return[...H].sort(([V],[L])=>V.localeCompare(L))}taskEventLabel(C){return[C.type,C.profile?.date||C.date?.text,C.profile?.place_name].filter(Boolean).join(" \xB7 ")}renderEventTasks(C){if(!C||!this.appState?.permissions?.canViewPrivate)return m;let H=this.taskEntries().filter(V=>V.event?.handle===C.handle&&V.status!=="Done");return H.length?n`<details class="event-tasks">
      <summary class="event-disclosure"><grampsjs-icon class="event-disclosure-chevron" .path=${n1} aria-hidden="true"></grampsjs-icon><grampsjs-icon .path=${T1} aria-hidden="true"></grampsjs-icon> Research tasks</summary>
      <ul class="person-task-list">${A1(H,V=>V.source.handle,V=>this.renderTaskRow(V))}</ul>
    </details>`:m}renderAddEventTask(C){let H=this.selected?.person;if(!C||!H||!this.appState?.permissions?.canViewPrivate||!this.appState.permissions.canAdd||!this.appState.apiPost)return m;let V=`Add research task for ${this.taskEventLabel(C)}`;return n`<button type="button" class="event-task-add" title=${V} aria-label=${V}
      @click=${()=>this.newTask(H,C)}>
      ${Y1}
    </button>`}async openResearchAction(C,H,V,L){this.claimPanel=void 0;let M={app:this.appState,selected:this.selected,key:JSON.stringify(C),parts:C,title:H,source:V,draftTitle:L};this.actionPanel=M,this.requestUpdate();try{let e=await l1(C,H);if(this.actionPanel!==M||this.appState!==M.app||this.selected!==M.selected)return;if(V&&(e.handle=V.handle),M.saved=await J(M.app.apiGet,e),V&&!M.saved)throw new Error("This task is no longer available. Reload tasks to refresh the list.");M.target=e}catch(e){M.problem=e.message}this.requestUpdate()}async submitResearchAction(C,H){if(C.preventDefault(),H.busy)return;let V=new FormData(C.currentTarget),L=String(V.get("title")??H.title).trim();if(!L)return;let M=Object.fromEntries(["scope","rationale","status","priority","outcome","notes"].map(i=>[i,String(V.get(i)??"").trim()]));M.status||="Open",M.title=L;let e=H.selected?.person??H.selected?.child,t=()=>this.isConnected&&this.active&&this.appState===H.app&&this.selected===H.selected&&this.actionPanel===H;if(!(!t()||!(H.saved?H.app.permissions.canEdit:H.app.permissions.canAdd))){H.busy=!0,H.problem=void 0,this.requestUpdate();try{let i=H.target,a=H.saved,A=H.parts;if(!H.source&&H.title===""){let l=V.get("attachment"),d=H.parts.at(-1);A=l?["event-task",e.handle,l,d]:["person-task",e.handle,d],i=await l1(A,L),a=await J(H.app.apiGet,i)}let o=e?{handle:e.handle,name:O(e)}:void 0,p=!H.saved&&a?a:await K1(H.app,{...i,title:L,person:o},M,a,t);if(p&&t()){if(p.source.title!==L||Object.entries(M).some(([l,d])=>l!=="title"&&p[l]!==d))throw new Error("Gramps returned different task values. Reload tasks to see the stored version.");Object.assign(H,{parts:A,key:JSON.stringify(A),title:L,saved:p,source:p.source,target:{...i,title:L},editing:!1,draftControls:void 0,focusHeading:!0}),H.selected.person&&this.openPersonTasks(e,this.personTasksPanel?.expanded,!0)}}catch(i){H.problem=i.message}finally{H.busy=!1,this.requestUpdate()}}}dismissTaskDialog(){this.actionPanel?.busy||(this.renderRoot.querySelector(".research-task-dialog")?.close(),this.actionPanel=void 0,this.taskWriteProblem=void 0,this.requestUpdate())}renderTaskDialog(C){let H=this.actionPanel;if(!H||H.app!==this.appState||H.selected!==this.selected||!this.appState.permissions?.canViewPrivate)return m;let V=H.saved&&H.parts[0]==="event-task"&&this.visibleTaskEvents(C).find(M=>M.handle===H.parts[2]),L=H.editing?"Edit task":H.saved?.source.title??"New task";return n`<dialog class="task-dialog research-task-dialog" aria-labelledby="task-dialog-title" @cancel=${M=>{M.preventDefault(),this.dismissTaskDialog()}}>
      <header class="task-dialog-header">
        <small>${[V?.type,O(C)].filter(Boolean).join(" \xB7 ")}</small>
        <button type="button" aria-label="Dismiss dialog" ?disabled=${H.busy}
          @click=${()=>this.dismissTaskDialog()}>×</button>
      </header>
      <h2 id="task-dialog-title" tabindex="-1">${L}</h2>
      ${this.renderResearchAction(H.parts,H.title)}
    </dialog>`}renderResearchAction(C,H){let V=this.appState;if(!V?.permissions?.canViewPrivate)return m;let L=this.actionPanel;if(L?.key!==JSON.stringify(C)||L.app!==V||L.selected!==this.selected)return m;let M=L.saved,e=M?V.permissions.canEdit&&V.apiPut:V.permissions.canAdd&&V.apiPost,t=L.target&&e&&(!M||L.editing),i=n`<button type="button" class="detail-action" ?disabled=${L.busy}
      @click=${()=>{t&&M?(L.editing=!1,L.focusHeading=!0,L.draftControls=void 0):this.dismissTaskDialog(),L.problem=void 0,this.requestUpdate()}}>${t?"Cancel":"Close"}</button>`,a=L.selected?.person,A=(d,v)=>n`<label class="task-text-field">${v}
      <textarea name=${d} maxlength="4000" .value=${M?.[d]??""}></textarea></label>`,o=M?.outcome??"",p=["","Evidence found","No evidence found","Inconclusive"];p.includes(o)||p.push(o);let l=n`<div class="task-field-pair">
      ${Object.entries({status:M?.status??"Open",priority:M?.priority??""}).map(([d,v])=>n`
        <label>${d==="status"?"Status":"Priority (optional)"}
          ${j1(d,t?L.draftControls?.[d]??v:v,{title:t?void 0:M?.source.title,disabled:!t&&!e,change:t?s=>{L.draftControls={...L.draftControls,[d]:s.currentTarget.value},this.requestUpdate()}:s=>this.quickTaskChange({parts:C,title:M.source.title,source:M.source,[d]:v},d,s)})}
        </label>`)}
    </div>`;return n`<div class="task-editor">
      ${L.problem?n`<div role="alert">${L.problem}</div>`:m}
      ${this.taskWriteProblem?n`<div role="alert">${this.taskWriteProblem}</div>`:m}
      ${t?n`
        <form class="research-form person-task-form" @keydown=${f5}
          @submit=${d=>this.submitResearchAction(d,L)}>
          ${!H&&a?n`<label>Attach to
            <select name="attachment">
              <option value="">${O(a)}</option>
              ${this.taskAttachmentGroups(a).map(([d,v])=>n`<optgroup label=${d}>${v.map(s=>n`
                <option value=${s.handle} ?selected=${C[0]==="event-task"&&C[2]===s.handle}>
                  ${this.taskEventLabel(s)}
                </option>`)}</optgroup>`)}
            </select>
          </label>`:m}
          <label>Task title <input name="title" required maxlength="200" .value=${M?.source.title??L.draftTitle??H}></label>
          <details class="task-additional-fields" ?open=${!!M}><summary>Research details</summary>
          ${A("scope","Search scope")}
          ${A("rationale","Rationale")}
          ${l}
          <label>Search result (optional)
            <select name="outcome">${p.map(d=>n`
              <option value=${d} ?selected=${d===o}>${d||"Select a result"}</option>`)}</select>
          </label>
          ${A("notes","Notes (optional)")}
          </details>
          <div class="research-form-actions">
            <button type="submit" class="detail-action task-primary" aria-keyshortcuts="Meta+Enter Control+Enter" ?disabled=${L.busy}>${M?"Save changes":"Create task"}</button>
            ${i}
          </div>
        </form>`:M?n`
          ${l}
          <dl>${[["Search scope",M.scope],["Rationale",M.rationale],["Search result",M.outcome],["Notes",M.notes]].filter(([d,v])=>v||d==="Search scope"||d==="Rationale").map(([d,v])=>n`<dt>${d}</dt><dd>${v}</dd>`)}</dl>
          <div class="research-form-actions">
            ${e?n`<button type="button" class="detail-action task-primary" @click=${()=>{L.editing=!0,L.focusHeading=!0,this.requestUpdate()}}>Edit task</button>`:m}
            ${this.link("task",M.source,"Open in Gramps")}
          </div>`:n`${L.problem?m:n`<div role="status">${L.target?"No task recorded":"Loading task\u2026"}</div>`}${i}`}
    </div>`}async openClaimReview(C,H,V,L){this.actionPanel=void 0;let M=this.selected,e=this.appState,t={event:C,family:H,citation:L,selected:M,app:e};this.claimPanel=t,this.requestUpdate();try{t.target=await U1(C,H,V,e.apiGet,L),t.saved=await Q1(e.apiGet,t.target)}catch(i){t.problem=i.message,t.target=void 0}this.requestUpdate()}async submitClaimReview(C,H){C.preventDefault();let V=V2.has(C.currentTarget),L=new FormData(C.currentTarget),M=String(L.get("conclusion")??"").trim(),e=String(L.get("outcome")??"");if(!e||H.busy)return;let t=()=>this.isConnected&&this.active&&this.selected===H.selected&&this.appState===H.app&&this.claimPanel===H;H.busy=!0,H.problem=void 0,this.requestUpdate();try{if(await l5(H.app,H.target,{conclusion:M,outcome:e},H.saved,t),!t()||(H.saved=await m1(H.app.apiGet,H.target),!t()))return;let i=H.family??H.event;this.reviewStatuses??=new Map;let a=H.citation?s1(H.event,H.family,H.citation):i;this.reviewStatuses.set(a,this.reviewStatus(H.saved,H.target)),V&&this.closeClaimReview()}catch(i){H.problem=i.message}finally{H.busy=!1,this.requestUpdate()}}closeClaimReview(){this.renderRoot?.querySelector(".claim-review-dialog")?.close(),this.claimPanel=void 0,this.requestUpdate()}renderClaimReviewDialog(){let C=this.claimPanel;if(!C||C.app!==this.appState||C.selected!==this.selected||!this.appState.permissions?.canViewPrivate)return m;let{event:H,family:V,citation:L}=C;return n`<dialog class="task-dialog claim-review-dialog" aria-labelledby="claim-review-title"
      @cancel=${M=>{M.preventDefault(),C.busy||this.closeClaimReview()}}>
      <header class="task-dialog-header">
        <small>${this.taskEventLabel(H)}</small>
        <button type="button" aria-label="Dismiss dialog" ?disabled=${C.busy}
          @click=${()=>this.closeClaimReview()}>×</button>
      </header>
      <h2 id="claim-review-title">${L?"Citation review":"Claim review"}</h2>
      ${this.renderClaimReview(H,V,[],L)}
    </dialog>`}renderClaimReview(C,H,V=[],L,M=!1){let e=this.appState;if(!e?.permissions?.canViewPrivate)return m;let i=L?s1(C,H,L):H??C,a=this.canMarkDone&&e.apiPost;if(!a&&!this.reviewStatuses?.has(i))return m;let A=this.claimPanel;if(M||A?.event!==C||A.family!==H||A.citation!==L||A.selected!==this.selected||A.app!==e){if(this.reviewStatuses?.has(i))return m;let s=L?"Review citation":"Review claim";return n`<button type="button" class="record-link review-trigger" aria-label=${s} title=${s}
        @click=${()=>this.openClaimReview(C,H,V,L)}>
        <grampsjs-icon .path=${z2} color="currentColor" aria-hidden="true"></grampsjs-icon>
      </button>`}let o=A.saved?.review,p=o&&JSON.stringify(o.basis)!==JSON.stringify(A.target?.basis),l=p?d5(o.snapshot,A.target):[],d=a&&A.target&&!A.saved?.remapped,v=n`<button type="button" class="detail-action" ?disabled=${A.busy}
      @click=${()=>this.closeClaimReview()}>Close</button>`;return n`<div class="research-editor claim-review-editor">
      ${A.problem?n`<div role="alert">${A.problem}</div>`:m}
      ${p?n`<div class="review-evidence-warning">
        <strong>Evidence changed</strong>
        ${l.length?n`<ul class="evidence-list">${l.map(s=>n`<li>${s}</li>`)}</ul>`:n`<div>This older review doesn’t show what changed.</div>`}
        ${d?n`<div>Check the current evidence before saving again.</div>`:m}
      </div>`:m}
      ${o?n`<div class="saved-review-summary">
        <div><strong>${L&&C2[o.outcome]||x1[o.outcome]?.label||"Reviewed"}</strong>${o.conclusion?`: ${o.conclusion}`:""}</div>
        <div class="review-metadata">
        ${o.createdAt?n`<div>Created ${new Date(o.createdAt).toLocaleString()}${o.createdBy?.name?` by ${o.createdBy.name}`:""}</div>`:m}
        ${o.updatedAt||o.assessedAt?n`<div>Last updated ${new Date(o.updatedAt??o.assessedAt).toLocaleString()}${o.updatedBy?.name?` by ${o.updatedBy.name}`:""}</div>`:m}
        </div>
      </div>`:m}
      ${A.saved?.remapped?n`<div>This imported review is read-only. Open the claim in Gramps to inspect its Note.</div>`:m}
      ${d?n`
        <form class="research-form" @keydown=${f5} @submit=${s=>this.submitClaimReview(s,A)}>
          <label>Assessment
            <select name="outcome" required>
              <option value="" disabled ?selected=${!x1[o?.outcome]}>Choose an assessment</option>
              ${Object.entries(x1).map(([s,{label:x}])=>n`
                <option value=${s} ?selected=${o?.outcome===s}>${L?C2[s]:x}</option>
              `)}
            </select>
          </label>
          <label>Reasoning (optional) <textarea name="conclusion" maxlength="4000">${o?.conclusion??""}</textarea></label>
          <div class="research-form-actions">
            <button type="submit" class="detail-action task-primary" ?disabled=${A.busy}>Save review</button>
            ${v}
          </div>
        </form>`:!o&&!A.problem?n`<div role="status">${A.target?"No review recorded":"Loading review\u2026"}</div>`:m}
      ${d?m:v}
    </div>`}renderItem({label:C,event:H,state:V,family:L,spouseHandle:M,review:e,proxy:t,reason:i,alternatives:a}){let A=H&&this.taskEntries().filter(d=>d.event?.handle===H.handle&&d.status!=="Done").length,o=this.renderReviewStatus(H,L,a),p=this.spouses?.get(M),l=H?this.renderClaimReview(H,L,a,void 0,!0):m;return n`
      <li class="checklist-item">
        <div class="event-label">
          <span class="event-label-heading">
            <strong>${C}</strong>
            ${o}
            ${l}
            ${this.link("family",L,"Open family in Gramps")}
          </span>
          ${p?n`<div class="event-subheading">${O(p)}</div>`:m}
        </div>
        <div class="event-evidence">
          ${H?this.renderEvent(H,"Open event in Gramps",!1,e):m}
          ${i?n`<div>${V==="review"?this.renderItemStatus("review",i):i}</div>`:m}
          ${t?n`<div>${this.renderItemStatus("review",`${H.type} used as a proxy`)}</div>`:m}
          ${e?n`<div>Differing entries need review</div>`:m}
          ${a?.length?n`
            <ul class="evidence-list" aria-label="Alternate events">${a.map(d=>n`
              <li>${this.renderEvent(d,"Open alternate event in Gramps",!0,e)}
                ${this.renderEventTasks(d)}
                ${L?m:this.renderClaimReview(d,void 0,[H,...a.filter(v=>v!==d)],void 0,!0)}</li>
            `)}</ul>
          `:m}
          ${H?.citation_list?.length?n`
            <details class="event-citations">
              <summary class="event-disclosure"><grampsjs-icon class="event-disclosure-chevron" .path=${n1} aria-hidden="true"></grampsjs-icon><grampsjs-icon .path=${B1} color="currentColor" aria-hidden="true"></grampsjs-icon> ${H.citation_list.length} ${H.citation_list.length===1?"citation":"citations"} · ${H.citation_list.filter(d=>this.evidence?.citations.get(d)?.media_list?.length).length} with media</summary>
              <ul class="citation-list" aria-label="Citations" role="list">${H.citation_list.map(d=>{let v=this.evidence?.citations.get(d),s=this.evidence?.sources.get(v?.source_handle),x=v?this.renderReviewStatus(H,L,[],d):m,Z=v&&x===m?this.renderClaimReview(H,L,[],d,!0):x;return n`<li class="citation-row">
                <span class="citation-marker">${Z===m?n`<span aria-hidden="true">·</span>`:Z}</span>
                <span class="citation-text">
                  ${v?n`
                    <span>${s?.title||"Source details unavailable"}</span>
                    ${v.page?n`<span class="citation-locator">${v.page}</span>`:m}
                  `:this.evidence||this.evidenceProblem?"Citation details unavailable":"Loading citation\u2026"}
                </span>
                ${v?n`<span class="citation-actions">
                  ${v.media_list?.length?n`<span class="citation-media-count">${v.media_list.length} media</span>`:n`
                    <span class="citation-media-warning" role="img" aria-label="No media attached" title="No media attached">
                      <grampsjs-icon .path=${K2} color="currentColor" aria-hidden="true"></grampsjs-icon>
                    </span>
                  `}
                  ${this.link("citation",v,"Open citation")}
                </span>`:m}
              </li>`})}</ul>
            </details>
          `:m}
          ${this.renderEventTasks(H)}
        </div>
        <div class="claim-statuses">${this.renderItemStatus(V)}${A?n`<span class="task-count">${A} active ${A===1?"task":"tasks"}</span>`:m}${this.renderAddEventTask(H)}</div>
      </li>
    `}};async function J3(r){await r.ready(),customElements.get(q1)||customElements.define(q1,M2),r.registerView({name:"overview",tag:q1,title:k5,icon:U2})}export{J3 as register};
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
lit-html/directive.js:
lit-html/directives/repeat.js:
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

lit-html/directive-helpers.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
