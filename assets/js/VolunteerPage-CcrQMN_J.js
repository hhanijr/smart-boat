import{c as C,j as e,v as j}from"./main-B8ubD5fE.js";import{r as x}from"./react-vendor-BFL8LH9h.js";import{u as z,a as L,F as O,c as g,b as A,d as c,e as D,f as G}from"./form-vendor-B3wbAReC.js";import{G as N,a as w,F as y,b as I,o as B}from"./GradientButton-CAS7_Abd.js";import{A as F}from"./alert-circle-Nq-dknm0.js";import{u as R}from"./i18n-vendor-CgxmzfGU.js";import{C as U}from"./check-circle-DTiD3qyA.js";import{U as k}from"./user-BlrbKGk7.js";import{M as W}from"./mail-LhrdFj5j.js";import{P as Y}from"./phone-DlMcViAy.js";import{M as H}from"./map-pin-CnitJqQo.js";import{M as J,T as K,a as Q,b as X}from"./map-vendor-D01sgv0l.js";/**
 * @license lucide-react v0.294.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const S=C("Briefcase",[["rect",{width:"20",height:"14",x:"2",y:"7",rx:"2",ry:"2",key:"eto64e"}],["path",{d:"M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16",key:"zwj3tp"}]]);/**
 * @license lucide-react v0.294.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Z=C("ChevronDown",[["path",{d:"m6 9 6 6 6-6",key:"qrunsl"}]]),E=({name:r,label:a,options:u,icon:m,error:o,...h})=>{const{register:n,formState:{errors:b}}=z(),p=b[r]?.message;return e.jsxs("div",{className:"space-y-1",children:[e.jsx("label",{htmlFor:r,className:"block text-sm font-medium text-gray-700 dark:text-gray-300",children:a}),e.jsxs("div",{className:"relative",children:[m&&e.jsx("div",{className:"absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500",children:m}),e.jsxs("select",{id:r,...n(r),...h,className:`
            block w-full
            ${m?"pl-10":"pl-4"}
            pr-10 py-2.5
            bg-white dark:bg-gray-700
            border rounded-md
            appearance-none
            transition-colors
            ${o?"border-error-500":"border-gray-300 dark:border-gray-600"}
            focus:outline-none focus:ring-2
            focus:ring-primary-500
            focus:border-transparent
            text-gray-900 dark:text-white
          `,children:[e.jsx("option",{value:"",className:"dark:bg-gray-700",children:"اختر..."}),u.map(d=>e.jsx("option",{value:d.value,className:"dark:bg-gray-700",children:d.label},d.value))]}),e.jsx("div",{className:"absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none",children:o?e.jsx(F,{size:20,className:"text-error-500"}):e.jsx(Z,{size:20,className:"text-gray-400 dark:text-gray-500"})})]}),o&&e.jsx("p",{className:"text-sm text-error-500 dark:text-error-400 mt-1",children:p})]})},_=({name:r,label:a,error:u,...m})=>{const{register:o,formState:{errors:h}}=z(),n=h[r]?.message;return e.jsxs("div",{className:"relative",children:[e.jsxs("div",{className:"flex items-start",children:[e.jsx("div",{className:"flex items-center h-5",children:e.jsx("input",{id:r,type:"checkbox",...o(r),...m,className:`
              h-4 w-4
              rounded
              border
              ${u?"border-error-500":"border-gray-300 dark:border-gray-600"}
              text-primary-600
              focus:ring-2
              focus:ring-primary-500
              focus:border-transparent
              bg-white
              dark:bg-gray-700
            `})}),e.jsx("div",{className:"ml-3 text-sm",children:e.jsx("label",{htmlFor:r,className:"font-medium text-gray-700 dark:text-gray-200",children:a})})]}),n&&e.jsx("p",{className:"mt-1 text-sm text-error-500",children:n})]})},ee=({onLocationSelect:r})=>(X({click:a=>{r(a.latlng)}}),null),re=/^(\+?\d{1,4}[-. ]?)?\(?\d{1,3}\)?[-. ]?\d{1,4}[-. ]?\d{1,4}[-. ]?\d{1,9}$/,se=g().shape({name:c().required("الاسم مطلوب").min(2,"يجب أن يكون الاسم أكثر من حرفين").max(50,"يجب أن يكون الاسم أقل من 50 حرفاً"),email:c().required("البريد الإلكتروني مطلوب").email("يرجى إدخال بريد إلكتروني صحيح"),phone:c().required("رقم الهاتف مطلوب").matches(re,"يرجى إدخال رقم هاتف صحيح"),type:c().required("يرجى اختيار نوع التطوع").oneOf(["vet","engineer","general"],"يرجى اختيار نوع تطوع صحيح"),experience:c().when("type",{is:r=>r==="vet"||r==="engineer",then:()=>c().required("الخبرة مطلوبة").min(50,"يرجى تقديم المزيد من التفاصيل عن خبرتك").max(1e3,"وصف الخبرة طويل جداً")}),availability:c().required("يرجى تحديد مدى تواجدك"),terms:A().oneOf([!0],"يجب الموافقة على الشروط والأحكام"),clinic:g().when("type",{is:"vet",then:()=>g({location:g({type:c().oneOf(["Point"]).required(),coordinates:D().of(G().required()).length(2).required("موقع العيادة مطلوب")}).required()}),otherwise:()=>g().optional()})}),ge=()=>{const{t:r}=R(),[a,u]=x.useState(null),[m,o]=x.useState(!1),[h,n]=x.useState(!1),[b,p]=x.useState(null),[d,v]=x.useState(!1),[i,M]=x.useState({}),s=L({resolver:B(se),mode:"onChange",defaultValues:{name:"",email:"",phone:"",type:"",experience:"",availability:"",terms:!1}}),q=async l=>{try{v(!0),(await j.checkEmail(l)).data.exists&&s.setError("email",{type:"manual",message:"هذا البريد الإلكتروني مسجل بالفعل. يرجى استخدام بريد إلكتروني آخر أو تسجيل الدخول إذا كنت قد تقدمت بطلب من قبل."})}catch(t){console.error("Error checking email:",t)}finally{v(!1)}},$=l=>{const t=l.target.value;t&&t.includes("@")&&q(t)};x.useEffect(()=>{const l=s.watch((t,{name:f,type:te})=>{if(f){const V=s.formState.errors[f];M(T=>({...T,[f]:V?.message||""}))}});return()=>l.unsubscribe()},[s.watch,s.formState.errors]);const P=async l=>{try{if(n(!0),p(null),l.type==="vet"&&!a){p("يرجى تحديد موقع العيادة على الخريطة"),n(!1);return}const t={...l,status:"pending",...l.type==="vet"?{clinic:{location:{type:"Point",coordinates:[a.lng,a.lat]}}}:{},createdAt:new Date};await j.apply(t),o(!0)}catch(t){console.error("Submission error:",t),p(t instanceof Error?t.message:"فشل في تقديم الطلب")}finally{n(!1)}};return m?e.jsx("div",{className:"pt-16 min-h-screen bg-gradient-to-b from-primary-50 to-ocean-50 flex items-center justify-center px-4",children:e.jsxs(N,{className:"max-w-md w-full p-8 text-center",children:[e.jsx("div",{className:"w-16 h-16 bg-success-100 rounded-full flex items-center justify-center mx-auto mb-6",children:e.jsx(U,{className:"w-8 h-8 text-success-600"})}),e.jsx("h2",{className:"text-2xl font-bold text-gray-800 mb-4",children:r("volunteer.thankYou")}),e.jsx("p",{className:"text-gray-600 mb-6",children:r("volunteer.applicationReceived")}),e.jsx(w,{onClick:()=>o(!1),variant:"ocean",fullWidth:!0,children:"تقديم طلب آخر"})]})}):e.jsxs("div",{className:"pt-16",children:[e.jsxs("section",{className:"relative h-[60vh] bg-cover bg-center flex items-center overflow-hidden",style:{backgroundImage:"linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(https://images.pexels.com/photos/3952240/pexels-photo-3952240.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2)"},children:[e.jsxs("div",{className:"absolute inset-0 pointer-events-none",children:[e.jsx("div",{className:"absolute top-1/4 left-1/4 w-64 h-64 bg-primary-500/20 rounded-full blur-3xl animate-pulse-glow"}),e.jsx("div",{className:"absolute bottom-1/3 right-1/4 w-96 h-96 bg-ocean-500/20 rounded-full blur-3xl animate-float"})]}),e.jsxs("div",{className:"container mx-auto px-4 text-white relative",children:[e.jsx("h1",{className:"text-4xl md:text-5xl font-bold mb-4",children:r("volunteer.title")}),e.jsx("p",{className:"text-xl max-w-2xl",children:r("volunteer.subtitle")})]})]}),e.jsx("section",{className:"py-16 bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-800",children:e.jsx("div",{className:"container mx-auto px-4",children:e.jsx("div",{className:"max-w-3xl mx-auto",children:e.jsx(O,{...s,children:e.jsx("form",{onSubmit:s.handleSubmit(P),className:"space-y-8",children:e.jsxs(N,{className:"p-8",children:[e.jsx("h2",{className:"text-2xl font-bold text-gray-800 dark:text-white mb-8",children:r("volunteer.formTitle")}),b&&e.jsxs("div",{className:"mb-6 p-4 bg-error-50 border-l-4 border-error-500 text-error-700 flex items-start",children:[e.jsx(F,{size:20,className:"mr-2 flex-shrink-0 mt-0.5"}),e.jsx("p",{children:b})]}),e.jsxs("div",{className:"space-y-8",children:[e.jsxs("div",{className:"space-y-6",children:[e.jsxs("h3",{className:"text-lg font-semibold text-gray-800 dark:text-white flex items-center",children:[e.jsx(k,{size:20,className:"mr-2 text-primary-600"}),r("volunteer.personalInfo")]}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-6",children:[e.jsx(y,{name:"name",label:r("volunteer.name"),placeholder:"أحمد محمد",icon:e.jsx(k,{size:20}),error:i.name}),e.jsx(y,{name:"email",type:"email",label:r("volunteer.email"),placeholder:"ahmed@example.com",icon:e.jsx(W,{size:20}),onChange:$,disabled:d,error:i.email})]}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-6",children:[e.jsx(y,{name:"phone",label:r("volunteer.phone"),placeholder:"+966 50 123 4567",icon:e.jsx(Y,{size:20}),error:i.phone}),e.jsx(E,{name:"type",label:r("volunteer.volunteerType"),options:[{value:"vet",label:r("volunteer.typeVet")},{value:"engineer",label:r("volunteer.typeEngineer")},{value:"general",label:r("volunteer.typeGeneral")}],icon:e.jsx(S,{size:20}),error:i.type})]})]}),s.watch("type")==="vet"&&e.jsxs("div",{className:"space-y-6",children:[e.jsxs("h3",{className:"text-lg font-semibold text-gray-800 dark:text-white flex items-center",children:[e.jsx(H,{size:20,className:"mr-2 text-primary-600"}),r("volunteer.locationTitle")]}),e.jsx("div",{className:"h-[300px] rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700",children:e.jsxs(J,{center:[24.7136,46.6753],zoom:13,style:{height:"100%",width:"100%"},children:[e.jsx(K,{url:"https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}),e.jsx(ee,{onLocationSelect:u}),a&&e.jsx(Q,{position:a})]})}),a&&e.jsxs("p",{className:"text-sm text-gray-600 dark:text-gray-400",children:["الموقع المحدد: ",a.lat.toFixed(6),", ",a.lng.toFixed(6)]}),i.clinic&&e.jsx("p",{className:"text-sm text-error-500",children:i.clinic})]}),(s.watch("type")==="vet"||s.watch("type")==="engineer")&&e.jsxs("div",{className:"space-y-6",children:[e.jsxs("h3",{className:"text-lg font-semibold text-gray-800 dark:text-white flex items-center",children:[e.jsx(S,{size:20,className:"mr-2 text-primary-600"}),"الخبرة المهنية"]}),e.jsx(I,{name:"experience",label:"أخبرنا عن خبرتك المهنية",placeholder:"يرجى وصف خبرتك ومؤهلاتك وأي شهادات ذات صلة...",error:i.experience})]}),e.jsxs("div",{className:"space-y-6",children:[e.jsx("h3",{className:"text-lg font-semibold text-gray-800 dark:text-white",children:"مدى التواجد"}),e.jsx(E,{name:"availability",label:"متى تكون متاحاً؟",options:[{value:"weekdays",label:"أيام الأسبوع"},{value:"weekends",label:"عطلات نهاية الأسبوع"},{value:"evenings",label:"المساء"},{value:"flexible",label:"مرن"}],error:i.availability})]}),e.jsxs("div",{className:"space-y-6",children:[e.jsx(_,{name:"terms",label:r("volunteer.termsAgree"),error:i.terms}),e.jsxs(w,{type:"submit",fullWidth:!0,disabled:h||!s.formState.isValid||d,className:`
                          relative
                          w-full
                          py-3
                          px-6
                          ${s.formState.isValid?"bg-blue-600 hover:bg-blue-700":"bg-gray-400"}
                          text-white
                          font-semibold
                          rounded-lg
                          shadow-lg
                          transition-all
                          duration-300
                          transform
                          hover:scale-105
                          focus:outline-none
                          focus:ring-2
                          focus:ring-blue-500
                          focus:ring-offset-2
                          disabled:opacity-50
                          disabled:cursor-not-allowed
                          group
                        `,children:[e.jsx("span",{className:"relative z-10",children:h?"جاري الإرسال...":d?"جاري التحقق من البريد...":s.formState.isValid?"تسجيل":"يرجى إكمال جميع الحقول المطلوبة"}),s.formState.isValid&&e.jsx("div",{className:`
                            absolute inset-0 
                            bg-white/20 
                            opacity-0 
                            group-hover:opacity-100 
                            transition-opacity 
                            duration-300
                            rounded-lg
                          `})]}),Object.keys(s.formState.errors).length>0&&e.jsxs("div",{className:"mt-4 p-4 bg-error-50 border-l-4 border-error-500 text-error-700",children:[e.jsx("h4",{className:"font-semibold mb-2",children:"يرجى تصحيح الأخطاء التالية:"}),e.jsx("ul",{className:"list-disc list-inside",children:Object.entries(s.formState.errors).map(([l,t])=>e.jsx("li",{children:t.message},l))})]})]})]})]})})})})})})]})};export{ge as default};
//# sourceMappingURL=VolunteerPage-CcrQMN_J.js.map
