'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, LoaderCircle, PackageOpen, X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
export function PageHead({ eyebrow, title, description, action }: {eyebrow: string; title: string; description: string; action?:ReactNode}) {
  return <motion.div className="page-head" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{duration:.35}}><div><div className="eyebrow"><span/>{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</motion.div>;
}
export function Loading() { return <div className="state-card"><LoaderCircle className="spin" size={27}/><span>Загрузка...</span></div>; }
export function Empty({text='Ничего не найдено'}:{text?:string}) { return <div className="state-card"><PackageOpen size={38} strokeWidth={1.2}/><strong>{text}</strong><small>Измените фильтры или добавьте данные.</small></div>; }
export function ErrorNote({text}:{text:string}) { return <div role="alert" className="error-note"><AlertCircle size={17}/>{text}</div>; }
export function Toast({text,onClose}: {text:string;onClose:()=>void}) {
  useEffect(()=>{if(!text)return; const t=setTimeout(onClose,3200);return()=>clearTimeout(t);},[text,onClose]);
  return <AnimatePresence>{text&&<motion.div role="status" className="toast" initial={{opacity:0,y:15,scale:.96}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:10}}><CheckCircle2 size={20}/><span>{text}</span><button aria-label="Закрыть" className="icon-btn" onClick={onClose}><X size={17}/></button></motion.div>}</AnimatePresence>;
}
export function Modal({open,title,subtitle,onClose,children,wide=false}:{open:boolean;title:string;subtitle?:string;onClose:()=>void;children:ReactNode;wide?:boolean}) {
  const id=useId(); const dialog=useRef<HTMLDivElement>(null); const closeRef=useRef(onClose); closeRef.current=onClose;
  useEffect(()=>{ if(!open)return; const old=document.body.style.overflow; const previous=document.activeElement as HTMLElement|null; document.body.style.overflow='hidden'; const timer=setTimeout(()=>dialog.current?.focus(),20); const fn=(e:KeyboardEvent)=>{if(e.key==='Escape')closeRef.current(); if(e.key==='Tab'){const list=Array.from(dialog.current?.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]')||[]); if(!list.length)return; const first=list[0],last=list[list.length-1]; if(e.shiftKey&&(document.activeElement===first||document.activeElement===dialog.current)){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}};window.addEventListener('keydown',fn);return()=>{clearTimeout(timer);document.body.style.overflow=old;window.removeEventListener('keydown',fn);previous?.focus();}; },[open]);
  return <AnimatePresence>{open&&<motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={onClose}><motion.div ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={id} className={`modal ${wide?'modal-wide':''}`} onClick={e=>e.stopPropagation()} initial={{opacity:0,y:20,scale:.98}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:15,scale:.98}} transition={{type:'spring',stiffness:340,damping:30}}><div className="modal-head"><div><h2 id={id}>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div><button type="button" onClick={onClose} className="icon-btn" aria-label="Закрыть"><X size={21}/></button></div>{children}</motion.div></motion.div>}</AnimatePresence>;
}
export function StockBadge({stock}:{stock:number}) { return <span className={`badge ${stock===0?'badge-red':stock<=5?'badge-amber':'badge-green'}`}><span/>{stock===0?'Нет в наличии':stock<=5?'Мало':'В наличии'}</span>; }
export function ProductImage({src,name,className=''}:{src:string;name:string;className?:string}) {return <div className={`product-image ${className}`}>{src?<img key={src} src={src} alt={name} onError={e=>{e.currentTarget.style.display='none';}}/>:null}<span className="image-fallback"><PackageOpen size={24} strokeWidth={1.2}/></span></div>;}
