import {React,useState,useEffect, use} from 'react'
import AuthForm from '@/components/AuthForm'
import { useRouter } from 'next/router'

export default function Login() {

    const router = useRouter()

  return (
    <div
         className="w-screen h-screen bg-cover bg-center bg-no-repeat flex items-center justify-center text-white"
        style={{ backgroundImage: "url('/image/scheduleImage.jpg')" }}
    >

        <div><AuthForm mode="login" /></div>
    </div>
  )
}
