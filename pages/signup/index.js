'use client'
import React from 'react'
import AuthForm from '@/components/AuthForm'

export default function signup() {
  return (
     <div
            className="w-screen h-screen bg-cover bg-center bg-no-repeat flex items-center justify-center text-white"
          style={{ backgroundImage: "url('/image/scheduleImage.jpg')" }}
        >
    
            <div><AuthForm mode="signup"/></div>
        </div>
  )
}
