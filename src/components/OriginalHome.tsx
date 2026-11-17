import React, { useState } from 'react'
import inviteBg from '../assets/images/invite-bg.png'
import scalablyLogoTrans from '../assets/images/logo-trans-without_text.png'
import scalablyLogo from '../assets/images/logo.png'
import userDefault from '../assets/images/user-default.png'
import '../styles/cloned-exact.css'

export const OriginalHome: React.FC = () => {
  const [copiedLink, setCopiedLink] = useState<string | null>(null)

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedLink(text)
    setTimeout(() => setCopiedLink(null), 2000)
  }

  return (
    <div className="app-wrapper min-h-screen flex flex-col relative text-left">
      <div className="flex relative">
        <div className="relative min-h-full flex flex-col w-full">
          {/* Main Content Area */}
          <div 
            id="sidebar" 
            className="bg-white transition-all relative min-h-screen w-full lg:pl-[88px]"
          >
            {/* 1:1 EXACT INVITE BACKGROUND FROM DEV3 */}
            <div 
              className="pointer-events-none absolute inset-0 z-0 h-full w-full bg-cover bg-center bg-no-repeat" 
              style={{ backgroundImage: `url(${inviteBg})` }}
            />

            {/* 1:1 EXACT CONTAINER */}
            <div 
              className="w-[90%] mx-auto md:mx-auto md:w-[90%] relative z-10 mt-5 flex-1 md:px-4" 
              id="container"
            >
              <div className="relative w-full h-full">
                
                {/* 1:1 EXACT LANGUAGE SWITCHER WITH US FLAG SVG */}
                <div className="flex justify-end mb-8">
                  <div className="relative inline-block text-left md:mb-2">
                    <button 
                      className="flex items-center border gap-2 border-primary-100 rounded-lg px-4 py-2 bg-white hover:bg-gray-50 min-w-[90px] focus:outline-none shadow-sm" 
                      aria-haspopup="listbox" 
                      aria-expanded="false"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none">
                        <g clipPath="url(#us-flag_svg__a)">
                          <rect width="24" height="24" fill="#fff" rx="12"></rect>
                          <path fill="#2F3F79" fillRule="evenodd" d="M0 0h14.4v11.2H0z" clipRule="evenodd"></path>
                          <path fill="#EA3540" fillRule="evenodd" d="M14.4 0v1.6h19.2V0zm0 3.2v1.6h19.2V3.2zm0 3.2V8h19.2V6.4zm0 3.2v1.6h19.2V9.6zM0 12.8v1.6h33.6v-1.6zM0 16v1.6h33.6V16zm0 3.2v1.6h33.6v-1.6zm0 3.2V24h33.6v-1.6z" clipRule="evenodd"></path>
                          <path fill="#fff" fillRule="evenodd" d="M1.6 1.6v1.6h1.6V1.6zm3.2 0v1.6h1.6V1.6zm3.2 0v1.6h1.6V1.6zm3.2 0v1.6h1.6V1.6zM9.6 3.2v1.6h1.6V3.2zm-3.2 0v1.6H8V3.2zm-3.2 0v1.6h1.6V3.2zM1.6 4.8v1.6h1.6V4.8zm3.2 0v1.6h1.6V4.8zm3.2 0v1.6h1.6V4.8zm3.2 0v1.6h1.6V4.8zM1.6 8v1.6h1.6V8zm3.2 0v1.6h1.6V8zM8 8v1.6h1.6V8zm3.2 0v1.6h1.6V8zM9.6 6.4V8h1.6V6.4zm-3.2 0V8H8V6.4zm-3.2 0V8h1.6V6.4z" clipRule="evenodd"></path>
                        </g>
                        <defs>
                          <clipPath id="us-flag_svg__a">
                            <rect width="24" height="24" fill="#fff" rx="12"></rect>
                          </clipPath>
                        </defs>
                      </svg>
                      <span className="font-medium text-base text-gray-800">ENG</span>
                      <svg className="w-4 h-4 ml-2 transition-transform text-gray-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"></path>
                      </svg>
                    </button>
                  </div>
                </div>

                {/* 1:1 EXACT CENTER WELCOME AREA */}
                <div className="flex flex-col items-center justify-center min-h-[calc(100vh-58px)] gap-8 w-full">
                  <div>
                    <div className="h-full">
                      <div className="w-full h-full flex items-center justify-center">
                        <div className="flex lg:mt-0 flex-col md:flex-row items-center md:items-start gap-12 p-4 md:p-12 border border-white rounded-3xl md:w-[690px] bg-white/10 backdrop-blur-[0.7px] shadow-sm">
                          
                          {/* 1:1 EXACT LOGO AVATAR CIRCLE */}
                          <div 
                            className="overflow-hidden flex justify-center items-center w-32 h-32 rounded-full shrink-0 md:mt-4 object-cover bg-white shadow-md p-3" 
                            style={{ backgroundColor: '#E6E8EC' }}
                          >
                            <img 
                              alt="Scalably Logo" 
                              className="object-contain w-24 h-24" 
                              src={scalablyLogoTrans} 
                            />
                          </div>

                          {/* 1:1 EXACT TITLE & INTRO */}
                          <div className="flex-1">
                            <h1 className="text-xl text-center md:text-left text-primary-700 font-medium line-clamp-2">
                              Welcome to Scalably
                            </h1>
                            <div className="mt-2 text-center md:text-left text-gray-800 text-sm leading-relaxed">
                              Explore the beta group and get started with everything Scalably has to offer. 
                              Please contact to Scalably Customer Service for prompt assistance if needed.
                            </div>
                            
                            {/* Social Linktree Icons */}
                            <div className="flex items-center justify-center md:justify-start gap-3 mt-4 mb-6 flex-wrap">
                              <span className="text-xs font-medium px-3 py-1 rounded-full bg-white/60 border border-white text-gray-700">
                                Discord
                              </span>
                              <span className="text-xs font-medium px-3 py-1 rounded-full bg-white/60 border border-white text-gray-700">
                                Telegram
                              </span>
                              <span className="text-xs font-medium px-3 py-1 rounded-full bg-white/60 border border-white text-gray-700">
                                X (Twitter)
                              </span>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-col-reverse md:flex-row items-stretch gap-4">
                              <button className="flex-1 px-6 py-2.5 rounded-xl border border-primary text-primary bg-white hover:bg-primary-50 font-medium text-sm transition">
                                About Us
                              </button>
                              <button className="flex-1 px-6 py-2.5 rounded-xl bg-primary text-white hover:bg-primary-700 font-medium text-sm transition shadow-sm">
                                Request Join Group
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 1:1 EXACT BETA GROUP CARDS ROW */}
                  <div className="w-full max-w-[690px] flex flex-col md:flex-row items-center gap-4">
                    {/* Card 1 */}
                    <div className="bg-white p-6 rounded-2xl w-full shadow-sm border border-gray-100">
                      <div className="flex items-center gap-4 mb-4">
                        <img 
                          src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=80" 
                          alt="Ant Community" 
                          className="w-12 h-12 rounded-full object-cover border border-gray-200" 
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-lg line-clamp-1 text-gray-900">Ant Community</span>
                            <span className="bg-[#FFE6B0] text-orange-500 text-xs font-medium px-2 py-0.5 rounded">
                              Beta
                            </span>
                          </div>
                          <div className="text-sm text-neutral inline-flex items-center gap-1">
                            <span>@ant_owner</span>
                            <span className="text-primary text-xs">✓</span>
                          </div>
                          <div className="text-xs text-neutral mt-0.5">342 Members</div>
                        </div>
                      </div>
                      <div className="mb-1 text-xs text-gray-700 font-medium">Join via Invite Link</div>
                      <div className="flex items-center gap-2">
                        <input 
                          type="text" 
                          readOnly 
                          value="http://localhost:3000/invites/YB9MMM9VQUZH/member" 
                          className="w-full bg-[#F8FAFF] border border-[#E3E8F0] rounded-lg px-3 py-2 text-base-blue-30 text-xs cursor-pointer select-all" 
                        />
                        <button 
                          onClick={() => handleCopy('http://localhost:3000/invites/YB9MMM9VQUZH/member')}
                          className="px-3 py-2 text-xs bg-primary text-white rounded-lg hover:bg-primary-700 transition shrink-0"
                        >
                          {copiedLink === 'http://localhost:3000/invites/YB9MMM9VQUZH/member' ? 'Copied!' : 'Copy'}
                        </button>
                      </div>
                    </div>

                    {/* Card 2 */}
                    <div className="bg-white p-6 rounded-2xl w-full shadow-sm border border-gray-100">
                      <div className="flex items-center gap-4 mb-4">
                        <img 
                          src="https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?w=120&auto=format&fit=crop&q=80" 
                          alt="Lumaris" 
                          className="w-12 h-12 rounded-full object-cover border border-gray-200" 
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-lg line-clamp-1 text-gray-900">Lumaris Arena</span>
                            <span className="bg-[#FFE6B0] text-orange-500 text-xs font-medium px-2 py-0.5 rounded">
                              Beta
                            </span>
                          </div>
                          <div className="text-sm text-neutral inline-flex items-center gap-1">
                            <span>@lumaris_official</span>
                            <span className="text-primary text-xs">✓</span>
                          </div>
                          <div className="text-xs text-neutral mt-0.5">1,280 Members</div>
                        </div>
                      </div>
                      <div className="mb-1 text-xs text-gray-700 font-medium">Join via Invite Link</div>
                      <div className="flex items-center gap-2">
                        <input 
                          type="text" 
                          readOnly 
                          value="http://localhost:3000/invites/TMCNJABURC5L/member" 
                          className="w-full bg-[#F8FAFF] border border-[#E3E8F0] rounded-lg px-3 py-2 text-base-blue-30 text-xs cursor-pointer select-all" 
                        />
                        <button 
                          onClick={() => handleCopy('http://localhost:3000/invites/TMCNJABURC5L/member')}
                          className="px-3 py-2 text-xs bg-primary text-white rounded-lg hover:bg-primary-700 transition shrink-0"
                        >
                          {copiedLink === 'http://localhost:3000/invites/TMCNJABURC5L/member' ? 'Copied!' : 'Copy'}
                        </button>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default OriginalHome
