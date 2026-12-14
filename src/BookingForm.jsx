import {useEffect, useState} from 'react';
const now=new Date();
const today=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
export default function BookingForm({rooms,selectedRoom}) {
 const [form,setForm]=useState({roomId:selectedRoom,owner:'Nam',title:'',date:today,startTime:'09:00',endTime:'10:00'}),[message,setMessage]=useState(''),[pending,setPending]=useState(false);
 useEffect(()=>{setForm(f=>({...f,roomId:selectedRoom}));},[selectedRoom]);
 const field=name=>({value:form[name],onChange:e=>setForm({...form,[name]:e.target.value})});
 async function submit(e){e.preventDefault();if(form.endTime<=form.startTime){setMessage('Giờ kết thúc phải sau giờ bắt đầu.');return;}setPending(true);setMessage('');try{const r=await fetch('/api/bookings',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...form,title:form.title.trim()})});const data=await r.json();setMessage(r.ok?'Đã đặt phòng. Xem chi tiết tại Lịch của tôi.':data.error);if(r.ok)setForm(f=>({...f,title:''}));}catch{setMessage('Không thể kết nối. Vui lòng thử lại.');}finally{setPending(false);}}
 return <form onSubmit={submit}><label>Phòng<select required {...field('roomId')}>{rooms.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></label><label>Nội dung<input required maxLength={200} {...field('title')}/></label><label>Ngày<input required type="date" {...field('date')}/></label><label>Từ<input required type="time" {...field('startTime')}/></label><label>Đến<input required type="time" {...field('endTime')}/></label><button disabled={pending}>{pending?'Đang đặt…':'Đặt phòng'}</button><p role="status">{message}</p></form>;
}
