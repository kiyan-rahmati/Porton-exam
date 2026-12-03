const KEY="proton_exam_v2";
const seed={users:[],courses:[],questions:[],exams:[],results:[],violations:[],notices:[],profiles:{}};
export function load(){try{const d=JSON.parse(localStorage.getItem(KEY));return d?{...seed,...d}:structuredClone(seed)}catch{return structuredClone(seed)}}
export function save(data){localStorage.setItem(KEY,JSON.stringify(data))}
export function reset(){localStorage.removeItem(KEY)}
