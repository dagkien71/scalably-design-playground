import React from 'react'
import inviteBg from '../assets/images/invite-bg.png'
import scalablyLogo from '../assets/images/logo.png'
import scalablyLogoTrans from '../assets/images/logo-trans-without_text.png'
import '../styles/live-exact.css'
import { PageId } from '../types/pages'

interface LiveOriginalHomeProps {
  onNavigate?: (pageId: PageId) => void
}

export const LiveOriginalHome: React.FC<LiveOriginalHomeProps> = ({ onNavigate }) => {
  return (
    <div className="w-full text-left">
      <div className="app-wrapper min-h-screen flex flex-col relative ">
        <div className="flex relative">
          
          {/* Left Vertical Bar */}
          <div className="transition-all delay-100 hidden lg:block group !duration-300 lg:w-[80px] lg:fixed top-0 !z-50 left-0 bg-white h-full pb-9 drop-shadow-[2px_0px_4px_rgba(3,7,18,0.04)] transition-width duration-200 ease-in-out">
            <div className="relative h-full">
              <div className="flex">
                <div className="border-r pt-4 h-full">
                  <div className="flex justify-center items-center mb-4">
                    <div className="cursor-pointer rotate-180">
                      <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" fill="none"><g stroke="#23262F" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" clipPath="url(#double-left-arrow_svg__a)"><path d="m12.46 7.096-5 5M7.46 12.096l5 5M17.46 7.096l-5 5M12.46 12.096l5 5"></path></g><defs><clipPath id="double-left-arrow_svg__a"><path fill="#fff" d="M.46.096h24v24h-24z"></path></clipPath></defs></svg>
                    </div>
                  </div>
                  <div className="shrink-0 pb-4 w-[80px] overflow-y-auto overflow-x-hidden scroll--simple h-[calc(100vh-450px)]"></div>
                </div>
                <div className="w-full px-2 relative overflow-hidden hidden">
                  <div>
                    <div className="flex items-center justify-end gap-2 border-b py-3">
                      <div className="cursor-pointer shrink-0 p-2 hover:bg-gray-100 rounded-full">
                        <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" fill="none"><g stroke="#23262F" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" clipPath="url(#double-left-arrow_svg__a)"><path d="m12.46 7.096-5 5M7.46 12.096l5 5M17.46 7.096l-5 5M12.46 12.096l5 5"></path></g><defs><clipPath id="double-left-arrow_svg__a"><path fill="#fff" d="M.46.096h24v24h-24z"></path></clipPath></defs></svg>
                      </div>
                    </div>
                    <p className="mt-4 font-medium text-center text-xs">Choose a group to see detail</p>
                  </div>
                </div>
              </div>

              {/* Bottom Login & Logo */}
              <div className="absolute w-full left-0 bottom-0">
                <div className="border-y border-base-gray-50">
                  <div 
                    onClick={() => onNavigate?.('login')}
                    className="flex items-center gap-4 p-4 cursor-pointer group-hover:w-[260px] hover:bg-gray-50 transition"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-primary-700 p-2 flex justify-center items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none"><path stroke="#FFF" strokeLinecap="round" strokeLinejoin="round" strokeMiterlimit="10" strokeWidth="1.5" d="m11.68 14.62 2.56-2.56-2.56-2.56M4 12.06h10.17"></path><path stroke="#FFF" strokeLinecap="round" strokeLinejoin="round" strokeMiterlimit="10" strokeWidth="1.5" d="M12 4c4.42 0 8 3 8 8s-3.58 8-8 8"></path></svg>
                    </div>
                    <p className="hidden opacity-0 text-body1 transition-all delay-100">Login</p>
                  </div>
                </div>
                <div className="block mx-auto px-6 mt-4">
                  <div className="h-10 transition-all w-9 relative duration-200">
                    <a href="/en" onClick={(e) => { e.preventDefault(); onNavigate?.('home') }}>
                      <img alt="sidebar.logo" loading="lazy" decoding="async" data-nimg="fill" className="object-cover object-left" sizes="100vw" src={scalablyLogo} style={{ position: "absolute", height: "100%", width: "100%", inset: "0px", color: "transparent" }} />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="relative min-h-full flex flex-col w-full">
            <header className="relative w-full z-[999] lg:hidden">
              <div className="w-full bg-white border-b border-grayscale-300 h-14 flex items-center justify-between px-4">
                <div className="relative inline-block text-left md:mb-2">
                  <button className="flex items-center border gap-2 border-primary-100 rounded-lg px-4 py-2 bg-white hover:bg-gray-50 min-w-[90px] focus:outline-none">
                    <span className="font-medium text-base">ENG</span>
                  </button>
                </div>
                <button 
                  onClick={() => onNavigate?.('login')}
                  className="sui-inline-flex sui-items-center sui-justify-center sui-whitespace-nowrap sui-rounded-md sui-ring-offset-background sui-transition-all sui-duration-200 sui-ease-in-out sui-bg-primary sui-text-white sui-button-14-semibold enabled:hover:sui-bg-primary/90 enabled:active:sui-scale-95 sui-h-9 sui-px-4 sui-py-2"
                >
                  Login
                </button>
              </div>
            </header>

            <div id="sidebar" className="bg-white transition-all relative min-h-screen w-full lg:pl-[88px]">
              <div className="pointer-events-none absolute inset-0 z-0 h-full w-full bg-cover bg-center bg-no-repeat" style={{ backgroundImage: `url(${inviteBg})` }}></div>
              <div className=" w-[90%] mx-auto md:mx-auto md:w-[90%] relative z-10 mt-5 flex-1 md:px-4" id="container">
                <div className="relative w-full h-full">
                  <div className="flex justify-end mb-8">
                    <div className="flex items-center gap-3">
                      <div className="relative inline-block text-left md:mb-2">
                        <button className="flex items-center border gap-2 border-primary-100 rounded-lg px-4 py-2 bg-white hover:bg-gray-50 min-w-[90px] focus:outline-none">
                          <span className="font-medium text-base">ENG</span>
                        </button>
                      </div>
                      <button 
                        onClick={() => onNavigate?.('login')}
                        className="hidden lg:flex sui-inline-flex sui-items-center sui-justify-center sui-whitespace-nowrap sui-rounded-md sui-ring-offset-background sui-transition-all sui-duration-200 sui-ease-in-out sui-bg-primary sui-text-white sui-button-14-semibold enabled:hover:sui-bg-primary/90 enabled:active:sui-scale-95 sui-h-9 sui-px-5 sui-py-2 cursor-pointer shadow-sm hover:shadow"
                      >
                        Login
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center min-h-[calc(100vh-58px)] gap-8 w-full">
                    <div>
                      <div className="h-full">
                        <div className="w-full h-full flex items-center justify-center">
                          <div className="flex lg:mt-0 flex-col md:flex-row items-center md:items-start gap-12 p-4 md:p-12 border border-white rounded-3xl md:w-[690px] bg-white/10 backdrop-blur-[0.7px]">
                            <div className="overflow-hidden flex justify-center items-center w-32 h-32 rounded-full shrink-0 md:mt-4 object-cover bg-white">
                              <img alt="group" loading="lazy" width="1000" height="1000" decoding="async" className="transition-all duration-700 ease-in-out grow-0 shrink-0 object-cover w-full h-full" style={{ color: "transparent" }} src="https://test-membership.scalably.com/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Flogo-trans-without_text.4c22ba18.png&amp;w=2048&amp;q=80" />
                            </div>
                            <div>
                              <h1 className="text-xl text-center md:text-left text-primary-700 font-medium line-clamp-2">Welcome to Scalably</h1>
                              <div className="mt-2 text-center md:text-left">Explore the beta group and get started with everything Scalably has to offer. Please contact to Scalably Customer Service for prompt assistance if needed.</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Community Cards */}
                    <div className="w-full flex flex-col md:flex-row items-center gap-4">
                      
                      {/* Ant Community Card */}
                      <div 
                        onClick={() => onNavigate?.('invite-ant')}
                        className="w-full cursor-pointer transition transform hover:-translate-y-1"
                      >
                        <div className="bg-white p-6 rounded-2xl w-full border border-gray-100 hover:border-primary/40 shadow-sm hover:shadow-md transition">
                          <div className="flex items-center gap-4 mb-4">
                            <div className="overflow-hidden flex justify-center items-center w-12 h-12 rounded-full object-cover border">
                              <img alt="Ant Community" loading="lazy" width="1000" height="1000" decoding="async" className="transition-all duration-700 ease-in-out grow-0 shrink-0 object-cover w-full h-full" src="https://test-membership.scalably.com/_next/image?url=https%3A%2F%2Fs3.ap-northeast-1.amazonaws.com%2Ftest-membership.scalably.com%2Fscalably-membership-svc%2Fdevelopment%2Fuser%2Fbadius3-XL-dba66116095d32e9c4edf145b31dd8a3.jpg&amp;w=2048&amp;q=80" style={{ color: "transparent" }} />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-lg line-clamp-1 hover:text-primary transition">Ant Community</span>
                                <span className="bg-[#FFE6B0] text-orange-500 text-xs font-medium px-2 py-0.5 rounded">Beta</span>
                              </div>
                            </div>
                          </div>
                          <div className="mb-1 text-gray-700 text-sm">Join via Invite Link</div>
                          <input type="text" readOnly={true} className="w-full bg-[#F8FAFF] border border-[#E3E8F0] rounded-lg px-3 py-2 text-primary text-sm cursor-pointer outline-none hover:bg-blue-50/50" value="https://test-membership.scalably.com/invites/YB9MMM9VQUZH/member" />
                        </div>
                      </div>

                      {/* Lumaris Card */}
                      <div 
                        onClick={() => onNavigate?.('community-147')}
                        className="w-full cursor-pointer transition transform hover:-translate-y-1"
                      >
                        <div className="bg-white p-6 rounded-2xl w-full border border-gray-100 hover:border-primary/40 shadow-sm hover:shadow-md transition">
                          <div className="flex items-center gap-4 mb-4">
                            <div className="overflow-hidden flex justify-center items-center w-12 h-12 rounded-full object-cover border">
                              <img alt="Lumaris" loading="lazy" width="1000" height="1000" decoding="async" className="transition-all duration-700 ease-in-out grow-0 shrink-0 object-cover w-full h-full" src="https://test-membership.scalably.com/_next/image?url=https%3A%2F%2Fs3.ap-northeast-1.amazonaws.com%2Ftest-membership.scalably.com%2Fscalably-membership-svc%2Fdevelopment%2Fuser%2Fblob-8427a1f311478b41264431daaa7801d1&amp;w=2048&amp;q=80" style={{ color: "transparent" }} />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-lg line-clamp-1 hover:text-primary transition">Lumaris - 国境を超えた挑戦とドラマ</span>
                                <span className="bg-[#FFE6B0] text-orange-500 text-xs font-medium px-2 py-0.5 rounded">Beta</span>
                              </div>
                            </div>
                          </div>
                          <div className="mb-1 text-gray-700 text-sm">Join via Invite Link</div>
                          <input type="text" readOnly={true} className="w-full bg-[#F8FAFF] border border-[#E3E8F0] rounded-lg px-3 py-2 text-primary text-sm cursor-pointer outline-none hover:bg-blue-50/50" value="https://test-membership.scalably.com/invites/TMCNJABURC5L/member" />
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
    </div>
  )
}
export default LiveOriginalHome

