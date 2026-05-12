import { useState, useEffect, useRef, useMemo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useDocument, STAGES, DEFAULT_SLIDE_SECTIONS } from '../../../contexts/DocumentContext'
import { AppLayout } from '../../layout/AppLayout'
import { ChevronLeftIcon } from '../../icons/ChevronIcons'

function TemplafySpinner({ size = 'sm' }) {
  const [w, h] = size === 'sm' ? [11, 20] : [13, 24]
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 19.37 36" style={{ width: w, height: h, flexShrink: 0, overflow: 'visible' }}>
      <style dangerouslySetInnerHTML={{ __html: `.fcso{animation:fcso 1.5s cubic-bezier(.4,0,.2,1) infinite;transform-origin:9.685px 18px}.fcsos{animation:fcso 1.5s cubic-bezier(.6,0,.2,1) infinite;transform-origin:9.685px 18px}.fcss{fill:currentColor;animation:fcsss 1.5s cubic-bezier(.4,0,.2,1) infinite}.fcsl{fill:currentColor;animation:fcsls 1.5s cubic-bezier(.4,0,.2,1) infinite}@keyframes fcso{0%{transform:rotate(0)}75%,100%{transform:rotate(180deg)}}@keyframes fcsss{0%{transform:rotate(0)}75%,100%{transform:rotate(360deg)}}@keyframes fcsls{0%{transform:rotate(0)}75%,100%{transform:rotate(180deg)}}` }} />
      <g className="fcsos"><path className="fcss" style={{ transformOrigin: '14.87px 24.81px' }} d="M13.76,21.64c-1.37,1.37-2.23,3.27-2.23,5.37v1.58h7.61v-9.16c-2.1,0-4,.85-5.38,2.22Z"/></g>
      <g className="fcso"><path className="fcsl" style={{ transformOrigin: '15.32px 8.29px' }} d="M11.5.21v8.73c0,4.21,3.42,7.62,7.64,7.62V7.83c0-4.21-3.42-7.62-7.64-7.62Z"/></g>
      <g className="fcsos"><path className="fcss" style={{ transformOrigin: '4.5px 11.17px' }} d="M5.62,14.34c1.37-1.37,2.23-3.27,2.23-5.37v-1.58H.24v9.16c2.1,0,4-.85,5.38-2.22Z"/></g>
      <g className="fcso"><path className="fcsl" style={{ transformOrigin: '4.05px 27.7px' }} d="M7.87,35.77v-8.73c0-4.21-3.42-7.62-7.64-7.62v8.73c0,4.21,3.42,7.62,7.64,7.62Z"/></g>
    </svg>
  )
}

const THEME_FOLDERS = {
  minimalist: 'Minimalist',
  colourful: 'Colourful',
  professional: 'Professional',
}

function SlideThumbnail({ slideIndex, themeFolder, done }) {
  return (
    <div style={{
      width: 100, height: 63, borderRadius: 6, flexShrink: 0,
      overflow: 'hidden', border: '1px solid #e5e7eb', position: 'relative',
    }}>
      <img
        src={`/themes/${themeFolder}/Slide${slideIndex}.jpeg`}
        alt=""
        style={{
          width: '100%', height: '100%', objectFit: 'cover', display: 'block',
          animation: done ? 'none' : 'thumbPulse 1.6s ease-in-out infinite',
          filter: done ? 'blur(2px)' : 'none',
          transition: 'filter 0.3s ease',
        }}
      />
      {done && (
        <div style={{
          position: 'absolute', inset: 0,
          background: 'rgba(0,0,0,0.45)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          animation: 'overlayFadeIn 0.25s ease forwards',
        }}>
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 16 16"
            style={{ animation: 'checkPop 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards' }}>
            <g fill="#ffffff">
              <path d="M8,0C3.6,0,0,3.6,0,8s3.6,8,8,8,8-3.6,8-8S12.4,0,8,0Zm3.707,6.707l-4,4c-.195,.195-.451,.293-.707,.293s-.512-.098-.707-.293l-2-2c-.391-.391-.391-1.023,0-1.414s1.023-.391,1.414,0l1.293,1.293,3.293-3.293c.391-.391,1.023-.391,1.414,0s.391,1.023,0,1.414Z" fill="#ffffff"/>
            </g>
          </svg>
        </div>
      )}
    </div>
  )
}

function SlideRow({ slide, totalSlides, done, themeFolder }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 16,
      padding: '12px 20px',
      borderBottom: '1px solid #f0f0f0',
    }}>
      <SlideThumbnail slideIndex={slide.slideIndex} themeFolder={themeFolder} done={done} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#737373', marginBottom: 4 }}>
          <span>Slide {slide.slideIndex} out of {totalSlides}</span>
          {!done && (
            <svg stroke="hsl(228, 97%, 42%)" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" style={{ width: 13, height: 13, flexShrink: 0 }}>
              <g>
                <circle cx="12" cy="12" r="9.5" fill="none" strokeWidth="3" strokeLinecap="round">
                  <animate attributeName="stroke-dasharray" dur="1.5s" calcMode="spline" values="0 150;42 150;42 150;42 150" keyTimes="0;0.475;0.95;1" keySplines="0.42,0,0.58,1;0.42,0,0.58,1;0.42,0,0.58,1" repeatCount="indefinite"/>
                  <animate attributeName="stroke-dashoffset" dur="1.5s" calcMode="spline" values="0;-16;-59;-59" keyTimes="0;0.475;0.95;1" keySplines="0.42,0,0.58,1;0.42,0,0.58,1;0.42,0,0.58,1" repeatCount="indefinite"/>
                </circle>
                <animateTransform attributeName="transform" type="rotate" dur="2s" values="0 12 12;360 12 12" repeatCount="indefinite"/>
              </g>
            </svg>
          )}
        </div>
        <div style={{
          fontSize: 16, fontWeight: 900, color: done ? '#1f2937' : '#374151',
          fontFamily: 'Garant, "Google Sans", "Plus Jakarta Sans", sans-serif',
          transition: 'color 0.3s',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          animation: done ? 'none' : 'thumbPulse 1.6s ease-in-out infinite',
        }}>
          {slide.title}
        </div>
      </div>
    </div>
  )
}

const REVIEW_CARD_W = 300
const REVIEW_CARD_H = 190
const REVIEW_CARD_STEP = 220
const CARD_AREA_H = 512

// Thumbnail sits bottom-right at padding 24px right, 18px bottom, 72×45
const THUMB_L = REVIEW_CARD_W - 24 - 72   // 204
const THUMB_T = REVIEW_CARD_H - 18 - 45   // 127
// Mag glass wanders within thumbnail bounds with a small margin
const MAG_X_MIN = THUMB_L - 16            // 188
const MAG_X_MAX = THUMB_L + 50            // 254
const MAG_Y_MIN = THUMB_T - 28            // 99
const MAG_Y_MAX = THUMB_T + 14            // 141

function ReviewCarousel({ slides, totalSlides, themeFolder, reviewSlideIdx, magPos, presentationReady, documentTitle, downloaded, onDownload, onBackToOutline, onCreateNew }) {
  const half = Math.floor(slides.length / 2)
  const shuffleOffsets = useMemo(() => slides.map(() => (Math.random() - 0.5) * 14), []) // eslint-disable-line react-hooks/exhaustive-deps
  const shuffleDelays = useMemo(() => slides.map(() => Math.random() * 0.28), []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e5e7eb', width: '100%', height: CARD_AREA_H, position: 'relative', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>

      {/* Card layer — shifts up when ready to make room for completion UI */}
      <motion.div
        animate={{ y: presentationReady ? -72 : 0 }}
        transition={{ duration: 0.5, delay: 0.3, ease: [0.4, 0, 0.2, 1] }}
        style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        {slides.map((slide, i) => {
          let offset = i - reviewSlideIdx
          if (offset > half) offset -= slides.length
          if (offset < -half) offset += slides.length

          const absDist = Math.abs(offset)
          const isCenter = offset === 0
          const scale = Math.max(0.48, 1 - absDist * 0.17)
          const opacity = absDist > 3 ? 0 : absDist > 2 ? 0.28 : absDist > 1 ? 0.68 : 1

          const targetX = presentationReady ? shuffleOffsets[i] : offset * REVIEW_CARD_STEP
          const targetScale = presentationReady ? 1 : scale
          const targetOpacity = presentationReady ? 0 : opacity
          const zIndex = presentationReady ? i : (20 - absDist)

          return (
            <motion.div
              key={i}
              animate={{ x: targetX, scale: targetScale, opacity: targetOpacity }}
              transition={presentationReady
                ? {
                    x: { duration: 0.45, ease: [0.4, 0, 0.2, 1], delay: shuffleDelays[i] },
                    scale: { duration: 0.45, ease: [0.4, 0, 0.2, 1], delay: shuffleDelays[i] },
                    opacity: { duration: 0.35, delay: 0.75 },
                  }
                : { duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
              style={{ position: 'absolute', width: REVIEW_CARD_W, zIndex }}
            >
              <div style={{
                background: '#fff', borderRadius: 16, padding: '22px 24px 18px', height: REVIEW_CARD_H,
                display: 'flex', flexDirection: 'column',
                border: '1px solid #e5e7eb',
                boxShadow: isCenter ? '0 8px 32px rgba(0,0,0,0.11)' : '0 2px 8px rgba(0,0,0,0.06)',
              }}>
                <div style={{ flex: 1, fontSize: 20, fontWeight: 700, color: '#1f2937', fontFamily: 'Garant, "Google Sans", "Plus Jakarta Sans", sans-serif', lineHeight: 1.25, overflow: 'hidden' }}>
                  {slide.title}
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 13, color: '#9ca3af' }}>Slide {slide.slideIndex} of {totalSlides}</span>
                  <img src={`/themes/${themeFolder}/Slide${slide.slideIndex}.jpeg`} alt=""
                    style={{ width: 72, height: 45, borderRadius: 5, objectFit: 'cover', border: '1px solid #e5e7eb' }} />
                </div>
              </div>
            </motion.div>
          )
        })}

        {/* Magnifying glass */}
        <AnimatePresence>
          {!presentationReady && (
            <motion.div
              exit={{ opacity: 0 }}
              animate={{ x: -REVIEW_CARD_W / 2 + magPos.x, y: -REVIEW_CARD_H / 2 + magPos.y }}
              transition={{ duration: 0.9, ease: [0.4, 0, 0.2, 1] }}
              style={{ position: 'absolute', top: '50%', left: '50%', zIndex: 30, pointerEvents: 'none' }}
            >
              <svg width="56" height="56" viewBox="0 0 24 24" fill="none"
                stroke="#4F46E5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
                style={{ filter: 'drop-shadow(0 2px 10px rgba(79,70,229,0.3))' }}>
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Black card */}
        <AnimatePresence>
          {presentationReady && !downloaded && (
            <motion.div
              initial={{ scale: 0.82, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.35, ease: [0.34, 1.56, 0.64, 1] }}
              style={{ position: 'absolute', width: REVIEW_CARD_W + 24, height: REVIEW_CARD_H + 8, zIndex: 50 }}
            >
              <motion.div
                animate={{ y: [0, -9, 0] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: 0.9 }}
                style={{ width: '100%', height: '100%', background: '#323232', borderRadius: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, position: 'relative', overflow: 'hidden', boxShadow: '0 0 0 1px rgba(41,48,56,0.02), 0 4px 8px 0 rgba(41,48,56,0.05), 0 12px 24px 0 rgba(41,48,56,0.05)' }}
              >
              {/* Top glow overlay — rises ahead of the card, peaks at top */}
              <motion.div
                animate={{ opacity: [0, 1, 0] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: ['easeOut', 'easeIn'], delay: 0.9 }}
                style={{
                  position: 'absolute', inset: 0, borderRadius: 16, pointerEvents: 'none', zIndex: 1,
                  background: 'linear-gradient(155deg, rgba(255,255,255,0.14) 0%, transparent 55%)',
                }}
              />
              <svg xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink" viewBox="60 78.75 581.25 562.5" width="36" height="36" style={{ position: 'relative', zIndex: 2 }}>
                <defs>
                  <linearGradient id="ppt-linear0" gradientUnits="userSpaceOnUse" x1="22.096001" y1="4.05626" x2="-0.876391" y2="26.0329" gradientTransform="matrix(15,0,0,15,0,0)"><stop offset="0.0582736" style={{stopColor:'rgb(100%,49.803922%,28.235294%)',stopOpacity:1}}/><stop offset="1" style={{stopColor:'rgb(89.803922%,28.627451%,35.686275%)',stopOpacity:1}}/></linearGradient>
                  <radialGradient id="ppt-radial0" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="matrix(-399.288723,399.288723,-672.056545,-672.056545,471.141014,241.960487)"><stop offset="0.151523" style={{stopColor:'rgb(66.666667%,11.372549%,17.647059%)',stopOpacity:1}}/><stop offset="0.380855" style={{stopColor:'rgb(81.960784%,16.862745%,9.411765%)',stopOpacity:0.439216}}/><stop offset="0.601996" style={{stopColor:'rgb(100%,23.529412%,0%)',stopOpacity:0}}/></radialGradient>
                  <radialGradient id="ppt-radial1" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="matrix(484.012072,-228.617844,414.174468,876.858248,-19.41075,588.617992)"><stop offset="0.4067" style={{stopColor:'rgb(100%,40%,98.431373%)',stopOpacity:0.501961}}/><stop offset="1" style={{stopColor:'rgb(91.764706%,23.921569%,0.392157%)',stopOpacity:0}}/></radialGradient>
                  <linearGradient id="ppt-linear1" gradientUnits="userSpaceOnUse" x1="27.549299" y1="28.1723" x2="47.729" y2="13.2157" gradientTransform="matrix(15,0,0,15,0,0)"><stop offset="0.310768" style={{stopColor:'rgb(100%,43.137255%,18.823529%)',stopOpacity:1}}/><stop offset="0.634576" style={{stopColor:'rgb(100%,62.745098%,36.078431%)',stopOpacity:1}}/></linearGradient>
                  <radialGradient id="ppt-radial2" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="matrix(355.857605,74.568775,-71.089695,339.254713,312.756014,393.631496)"><stop offset="0.78593" style={{stopColor:'rgb(100%,62.745098%,36.078431%)',stopOpacity:0}}/><stop offset="0.904889" style={{stopColor:'rgb(100%,80.784314%,51.764706%)',stopOpacity:1}}/></radialGradient>
                  <radialGradient id="ppt-radial3" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="matrix(307.211443,-201.015927,192.233827,293.789814,369.794998,355.780506)"><stop offset="0.295239" style={{stopColor:'rgb(100%,60%,91.372549%)',stopOpacity:0.8}}/><stop offset="0.727968" style={{stopColor:'rgb(100%,60%,91.372549%)',stopOpacity:0}}/></radialGradient>
                  <radialGradient id="ppt-radial4" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="matrix(257.143156,-294.39511,268.864458,234.843083,328.567486,398.717995)"><stop offset="0" style={{stopColor:'rgb(99.215686%,43.137255%,97.647059%)',stopOpacity:1}}/><stop offset="0.637205" style={{stopColor:'rgb(100%,60%,26.666667%)',stopOpacity:1}}/><stop offset="0.85186" style={{stopColor:'rgb(98.823529%,76.862745%,47.45098%)',stopOpacity:1}}/></radialGradient>
                  <radialGradient id="ppt-radial5" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="matrix(-29.045837,196.819309,-444.814842,-65.644064,302.984991,115.919852)"><stop offset="0.144283" style={{stopColor:'rgb(100%,55.294118%,7.45098%)',stopOpacity:1}}/><stop offset="0.537266" style={{stopColor:'rgb(100%,49.803922%,16.078431%)',stopOpacity:0}}/></radialGradient>
                  <radialGradient id="ppt-radial6" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="matrix(239.999814,239.999814,-239.999814,239.999814,59.97075,345)"><stop offset="0" style={{stopColor:'rgb(97.254902%,9.803922%,24.313725%)',stopOpacity:1}}/><stop offset="0.939062" style={{stopColor:'rgb(57.254902%,2.352941%,8.627451%)',stopOpacity:1}}/></radialGradient>
                  <radialGradient id="ppt-radial7" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="matrix(0.000000000000010287,167.999997,-191.25,0.000000000000011711,179.970002,488.999977)"><stop offset="0.575893" style={{stopColor:'rgb(100%,69.019608%,33.333333%)',stopOpacity:0}}/><stop offset="0.973806" style={{stopColor:'rgb(100%,94.901961%,74.509804%)',stopOpacity:0.301961}}/></radialGradient>
                </defs>
                <path style={{fill:'url(#ppt-linear0)'}} d="M 641.199219 360 C 641.199219 204.667969 515.292969 78.75 359.976562 78.75 C 204.660156 78.75 78.75 204.667969 78.75 360 C 78.75 515.332031 204.660156 641.25 359.976562 641.25 C 515.292969 641.25 641.199219 515.332031 641.199219 360 Z"/>
                <path style={{fill:'url(#ppt-radial0)'}} d="M 641.199219 360 C 641.199219 204.667969 515.292969 78.75 359.976562 78.75 C 204.660156 78.75 78.75 204.667969 78.75 360 C 78.75 515.332031 204.660156 641.25 359.976562 641.25 C 515.292969 641.25 641.199219 515.332031 641.199219 360 Z"/>
                <path style={{fill:'url(#ppt-radial1)'}} d="M 641.199219 360 C 641.199219 204.667969 515.292969 78.75 359.976562 78.75 C 204.660156 78.75 78.75 204.667969 78.75 360 C 78.75 515.332031 204.660156 641.25 359.976562 641.25 C 515.292969 641.25 641.199219 515.332031 641.199219 360 Z"/>
                <path style={{fill:'url(#ppt-linear1)'}} d="M 360.015625 78.75 C 515.328125 78.753906 641.234375 204.671875 641.234375 360 C 641.234375 411.671875 627.273438 460.070312 602.960938 501.679688 L 607.53125 491.558594 C 635.363281 429.761719 590.125 359.832031 522.347656 359.882812 L 410.417969 359.96875 C 382.59375 359.992188 360.015625 337.433594 360.015625 309.609375 L 360.015625 197.476562 C 360.011719 129.671875 290.003906 84.484375 228.222656 112.410156 L 219.226562 116.484375 C 260.632812 92.492188 308.71875 78.75 360.015625 78.75 Z"/>
                <path style={{fill:'url(#ppt-radial2)'}} d="M 360.015625 78.75 C 515.328125 78.753906 641.234375 204.671875 641.234375 360 C 641.234375 411.671875 627.273438 460.070312 602.960938 501.679688 L 607.53125 491.558594 C 635.363281 429.761719 590.125 359.832031 522.347656 359.882812 L 410.417969 359.96875 C 382.59375 359.992188 360.015625 337.433594 360.015625 309.609375 L 360.015625 197.476562 C 360.011719 129.671875 290.003906 84.484375 228.222656 112.410156 L 219.226562 116.484375 C 260.632812 92.492188 308.71875 78.75 360.015625 78.75 Z"/>
                <path style={{fill:'url(#ppt-radial3)'}} d="M 360.015625 78.75 C 515.328125 78.753906 641.234375 204.671875 641.234375 360 C 641.234375 411.671875 627.273438 460.070312 602.960938 501.679688 L 607.53125 491.558594 C 635.363281 429.761719 590.125 359.832031 522.347656 359.882812 L 410.417969 359.96875 C 382.59375 359.992188 360.015625 337.433594 360.015625 309.609375 L 360.015625 197.476562 C 360.011719 129.671875 290.003906 84.484375 228.222656 112.410156 L 219.226562 116.484375 C 260.632812 92.492188 308.71875 78.75 360.015625 78.75 Z"/>
                <path style={{fill:'url(#ppt-radial4)'}} d="M 360.015625 78.75 C 515.328125 78.753906 641.234375 204.671875 641.234375 360 C 641.234375 411.671875 627.273438 460.070312 602.960938 501.679688 L 607.53125 491.558594 C 635.363281 429.761719 590.125 359.832031 522.347656 359.882812 L 410.417969 359.96875 C 382.59375 359.992188 360.015625 337.433594 360.015625 309.609375 L 360.015625 197.476562 C 360.011719 129.671875 290.003906 84.484375 228.222656 112.410156 L 219.226562 116.484375 C 260.632812 92.492188 308.71875 78.75 360.015625 78.75 Z"/>
                <path style={{fill:'url(#ppt-radial5)'}} d="M 360.015625 78.75 C 515.328125 78.753906 641.234375 204.671875 641.234375 360 C 641.234375 411.671875 627.273438 460.070312 602.960938 501.679688 L 607.53125 491.558594 C 635.363281 429.761719 590.125 359.832031 522.347656 359.882812 L 410.417969 359.96875 C 382.59375 359.992188 360.015625 337.433594 360.015625 309.609375 L 360.015625 197.476562 C 360.011719 129.671875 290.003906 84.484375 228.222656 112.410156 L 219.226562 116.484375 C 260.632812 92.492188 308.71875 78.75 360.015625 78.75 Z"/>
                <path style={{fill:'url(#ppt-radial6)'}} d="M 108.75 345 L 251.25 345 C 278.175781 345 300 366.824219 300 393.75 L 300 536.25 C 300 563.175781 278.175781 585 251.25 585 L 108.75 585 C 81.824219 585 60 563.175781 60 536.25 L 60 393.75 C 60 366.824219 81.824219 345 108.75 345 Z"/>
                <path style={{fill:'url(#ppt-radial7)'}} d="M 108.75 345 L 251.25 345 C 278.175781 345 300 366.824219 300 393.75 L 300 536.25 C 300 563.175781 278.175781 585 251.25 585 L 108.75 585 C 81.824219 585 60 563.175781 60 536.25 L 60 393.75 C 60 366.824219 81.824219 345 108.75 345 Z"/>
                <path style={{fill:'rgb(100%,100%,100%)'}} d="M 168.292969 488.90625 L 168.292969 533.570312 L 137.417969 533.570312 L 137.417969 396.425781 L 185.117188 396.425781 C 202.195312 396.425781 215.195312 400.15625 224.117188 407.617188 C 233.105469 415.074219 237.597656 426.136719 237.597656 440.800781 C 237.597656 455.914062 232.5625 467.707031 222.492188 476.1875 C 212.488281 484.667969 199.039062 488.90625 182.152344 488.90625 Z M 168.292969 420.144531 L 168.292969 465.1875 L 181.199219 465.1875 C 188.84375 465.1875 194.742188 463.183594 198.882812 459.164062 C 203.023438 455.148438 205.097656 449.378906 205.097656 441.855469 C 205.097656 434.90625 203.054688 429.550781 198.976562 425.785156 C 194.960938 422.023438 189.195312 420.144531 181.675781 420.144531 Z"/>
              </svg>
              <span style={{ color: '#fff', fontSize: 16, fontWeight: 700, fontFamily: 'Garant, "Google Sans", "Plus Jakarta Sans", sans-serif', textAlign: 'center', padding: '0 16px', position: 'relative', zIndex: 2 }}>
                {documentTitle}
              </span>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Completion UI — appears inside the container below the card stack */}
      <AnimatePresence>
        {presentationReady && !downloaded && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.75, ease: [0.4, 0, 0.2, 1] }}
            style={{ position: 'absolute', top: 323, left: 0, right: 0, textAlign: 'center', padding: '0 24px' }}
          >
            <div style={{ fontSize: 20, fontWeight: 700, color: '#1f2937', marginBottom: 5, fontFamily: 'Garant, "Google Sans", "Plus Jakarta Sans", sans-serif' }}>
              Your presentation is ready
            </div>
            <div style={{ fontSize: 13, color: '#737373', marginBottom: 18 }}>
              Download and review for accuracy
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button
                style={{ display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, padding: '0 12px', height: 40, borderRadius: 6, border: 'none', background: 'rgba(50,50,50,0.13)', color: '#464646', fontSize: 14, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer', position: 'relative', isolation: 'isolate' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(50,50,50,0.2)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(50,50,50,0.13)'}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.834 1.12798C6.76212 1.06346 6.67309 1.02114 6.57767 1.00613C6.48226 0.991126 6.38453 1.00408 6.29632 1.04343C6.20811 1.08277 6.13318 1.14683 6.08059 1.22785C6.02801 1.30887 6.00002 1.40339 6 1.49998V4.01398C3.866 4.12998 0 5.08998 0 10.5C0.000179659 10.6077 0.035132 10.7125 0.099655 10.7987C0.164178 10.8849 0.254822 10.948 0.358097 10.9786C0.461372 11.0092 0.571756 11.0056 0.672822 10.9683C0.773887 10.9311 0.86023 10.8622 0.919 10.772C1.47024 9.9243 2.22268 9.22619 3.10923 8.7399C3.99578 8.25362 4.98888 7.99427 6 7.98498V10.5C6.00002 10.5966 6.02801 10.6911 6.08059 10.7721C6.13318 10.8531 6.20811 10.9172 6.29632 10.9565C6.38453 10.9959 6.48226 11.0088 6.57767 10.9938C6.67309 10.9788 6.76212 10.9365 6.834 10.872L11.834 6.37198C11.8862 6.32509 11.928 6.26773 11.9566 6.20364C11.9851 6.13955 11.9999 6.07016 11.9999 5.99998C11.9999 5.9298 11.9851 5.86041 11.9566 5.79632C11.928 5.73223 11.8862 5.67487 11.834 5.62798L6.834 1.12798Z" fill="#464646"/></svg>
                Save to
              </button>
              <button
                onClick={onDownload}
                style={{ display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, padding: '0 12px', height: 40, borderRadius: 6, border: 'none', background: '#4A61ED', color: '#fff', fontSize: 14, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer', position: 'relative', isolation: 'isolate' }}
                onMouseEnter={e => e.currentTarget.style.background = '#3a51dd'}
                onMouseLeave={e => e.currentTarget.style.background = '#4A61ED'}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 11C12 11.5523 11.5523 12 11 12H1C0.447715 12 0 11.5523 0 11V10H12V11ZM7 4.17285L9.04297 2.12988L10.457 3.54395L6 8.00098L1.54297 3.54395L2.95703 2.12988L5 4.17285V0H7V4.17285Z" fill="white"/></svg>
                Download document
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Downloaded UI */}
      <AnimatePresence>
        {downloaded && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
            style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 24px', gap: 0 }}
          >
            {/* Checkmark icon */}
            <svg width="52" height="52" viewBox="0 0 52 52" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginBottom: 16 }}>
              <path d="M11 27L21 37L41 17" stroke="#C0C0C0" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#1f2937', marginBottom: 6, fontFamily: 'Garant, "Google Sans", "Plus Jakarta Sans", sans-serif' }}>
              Downloaded
            </div>
            <div style={{ fontSize: 13, color: '#737373', marginBottom: 20 }}>
              Your presentation has been downloaded
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 20 }}>
              <button
                style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px', height: 40, borderRadius: 6, border: 'none', background: 'rgba(50,50,50,0.13)', color: '#464646', fontSize: 14, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(50,50,50,0.2)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(50,50,50,0.13)'}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.834 1.12798C6.76212 1.06346 6.67309 1.02114 6.57767 1.00613C6.48226 0.991126 6.38453 1.00408 6.29632 1.04343C6.20811 1.08277 6.13318 1.14683 6.08059 1.22785C6.02801 1.30887 6.00002 1.40339 6 1.49998V4.01398C3.866 4.12998 0 5.08998 0 10.5C0.000179659 10.6077 0.035132 10.7125 0.099655 10.7987C0.164178 10.8849 0.254822 10.948 0.358097 10.9786C0.461372 11.0092 0.571756 11.0056 0.672822 10.9683C0.773887 10.9311 0.86023 10.8622 0.919 10.772C1.47024 9.9243 2.22268 9.22619 3.10923 8.7399C3.99578 8.25362 4.98888 7.99427 6 7.98498V10.5C6.00002 10.5966 6.02801 10.6911 6.08059 10.7721C6.13318 10.8531 6.20811 10.9172 6.29632 10.9565C6.38453 10.9959 6.48226 11.0088 6.57767 10.9938C6.67309 10.9788 6.76212 10.9365 6.834 10.872L11.834 6.37198C11.8862 6.32509 11.928 6.26773 11.9566 6.20364C11.9851 6.13955 11.9999 6.07016 11.9999 5.99998C11.9999 5.9298 11.9851 5.86041 11.9566 5.79632C11.928 5.73223 11.8862 5.67487 11.834 5.62798L6.834 1.12798Z" fill="#464646"/></svg>
                Save to
              </button>
              <button
                style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px', height: 40, borderRadius: 6, border: 'none', background: '#4A61ED', color: '#fff', fontSize: 14, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer' }}
                onMouseEnter={e => e.currentTarget.style.background = '#3a51dd'}
                onMouseLeave={e => e.currentTarget.style.background = '#4A61ED'}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 11C12 11.5523 11.5523 12 11 12H1C0.447715 12 0 11.5523 0 11V10H12V11ZM7 4.17285L9.04297 2.12988L10.457 3.54395L6 8.00098L1.54297 3.54395L2.95703 2.12988L5 4.17285V0H7V4.17285Z" fill="white"/></svg>
                Download again
              </button>
            </div>
            <div style={{ display: 'flex', gap: 28, justifyContent: 'center' }}>
              <button
                onClick={onBackToOutline}
                style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: '#737373', fontSize: 13, fontWeight: 500, fontFamily: 'inherit', cursor: 'pointer', padding: 0 }}
                onMouseEnter={e => e.currentTarget.style.color = '#1f2937'}
                onMouseLeave={e => e.currentTarget.style.color = '#737373'}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
                Back to outline
              </button>
              <button
                onClick={onCreateNew}
                style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: '#737373', fontSize: 13, fontWeight: 500, fontFamily: 'inherit', cursor: 'pointer', padding: 0 }}
                onMouseEnter={e => e.currentTarget.style.color = '#1f2937'}
                onMouseLeave={e => e.currentTarget.style.color = '#737373'}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>
                Create new document
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const REVIEW_DURATION = 60000

const REVIEW_PHRASES = [
  'Validating logical flow', 'Tightening the bridge', 'Auditing terminology',
  'Calibrating tone', 'Looking for redundancy', 'Sharpening framing',
  'Aligning points', 'Refining language', 'Auditing framing',
  'Reviewing flow', 'Reconsidering the order', 'Resolving ambiguity',
  'Tightening structure', 'Sharpening emphasis', 'Reviewing coherence',
  'Auditing clarity', 'Aligning sections', 'Calibrating pacing',
  'Resolving inconsistencies', 'Reviewing balance', 'Tightening phrasing',
  'Auditing consistency', 'Refining the structure', 'Reviewing emphasis',
  'Aligning the narrative', 'Resolving overlap', 'Calibrating density',
]

export function StepCreating() {
  const { slideSections, setStage, selectedTheme, documentTitle, resetFlow } = useDocument()
  const themeFolder = THEME_FOLDERS[selectedTheme] || 'Minimalist'
  const sections = slideSections?.length ? slideSections : DEFAULT_SLIDE_SECTIONS
  const slides = sections.flatMap(s => s.slides).sort((a, b) => a.slideIndex - b.slideIndex)
  const total = slides.length

  const [doneSet, setDoneSet] = useState(new Set())
  const [lastDoneIndex, setLastDoneIndex] = useState(null)
  const timersRef = useRef([])

  const [reviewPhase, setReviewPhase] = useState(false)
  const [reviewPct, setReviewPct] = useState(0)
  const [reviewSlideIdx, setReviewSlideIdx] = useState(0)
  const [reviewPhrase, setReviewPhrase] = useState(null)
  const [magPos, setMagPos] = useState({ x: 40, y: 40 })
  const [presentationReady, setPresentationReady] = useState(false)
  const [downloaded, setDownloaded] = useState(false)
  const reviewStartedRef = useRef(false)

  const allDone = doneSet.size === total

  function skipToReview() {
    timersRef.current.forEach(clearTimeout)
    const lastIdx = slides.length - 1
    setDoneSet(new Set(slides.map((_, i) => i)))
    setLastDoneIndex(lastIdx)
  }

  // Slide creation timers — each slide takes a random 2–6s after the previous
  useEffect(() => {
    const order = shuffle(slides.map((_, i) => i))
    let step = 0
    let cancelled = false

    const scheduleNext = () => {
      if (cancelled || step >= order.length) return
      const delay = 2000 + Math.random() * 4000
      timersRef.current.push(setTimeout(() => {
        if (cancelled) return
        const idx = order[step++]
        setDoneSet(prev => new Set([...prev, idx]))
        setLastDoneIndex(idx)
        scheduleNext()
      }, delay))
    }
    scheduleNext()

    return () => {
      cancelled = true
      timersRef.current.forEach(clearTimeout)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Review phase: starts when all slides done
  useEffect(() => {
    if (!allDone || reviewStartedRef.current) return
    reviewStartedRef.current = true
    setReviewPhase(true)

    // Progress bar: fills 60→100% over REVIEW_DURATION
    const startTime = Date.now()
    const progressId = setInterval(() => {
      const pct = Math.min((Date.now() - startTime) / REVIEW_DURATION * 100, 100)
      setReviewPct(pct)
      if (pct >= 100) { clearInterval(progressId); setPresentationReady(true) }
    }, 120)

    // Cycle through slides — randomised 2–6 s per slide
    const reviewOrder = shuffle(slides.map((_, i) => i))
    let reviewStep = 0
    let cancelled = false

    const nextSlide = () => {
      if (reviewStep >= reviewOrder.length) reviewStep = 0
      setReviewSlideIdx(reviewOrder[reviewStep++])
    }
    nextSlide()

    const scheduleNextSlide = () => {
      if (cancelled) return
      setTimeout(() => {
        nextSlide()
        scheduleNextSlide()
      }, 2000 + Math.random() * 4000)
    }
    scheduleNextSlide()

    // Cycle review phrases with random 2–6 s each
    const phraseOrder = shuffle(REVIEW_PHRASES.map((_, i) => i))
    let phraseStep = 0
    const nextPhrase = () => {
      if (phraseStep >= phraseOrder.length) { phraseStep = 0 }
      setReviewPhrase(REVIEW_PHRASES[phraseOrder[phraseStep++]])
    }
    nextPhrase()
    const scheduleNextPhrase = () => {
      if (cancelled) return
      setTimeout(() => { nextPhrase(); scheduleNextPhrase() }, 2000 + Math.random() * 4000)
    }
    scheduleNextPhrase()

    // Magnifying glass wanders over the center card's thumbnail
    const moveMag = () => {
      if (cancelled) return
      setMagPos({
        x: MAG_X_MIN + Math.random() * (MAG_X_MAX - MAG_X_MIN),
        y: MAG_Y_MIN + Math.random() * (MAG_Y_MAX - MAG_Y_MIN),
      })
      setTimeout(moveMag, 700 + Math.random() * 800)
    }
    moveMag()

    return () => {
      cancelled = true
      clearInterval(progressId)
    }
  }, [allDone]) // eslint-disable-line react-hooks/exhaustive-deps

  const barProgress = reviewPhase
    ? 60 + reviewPct * 0.4
    : total > 0 ? (doneSet.size / total) * 60 : 0

  const subtitleKey = reviewPhase ? reviewPhrase : lastDoneIndex
  const subtitleText = reviewPhase
    ? reviewPhrase
    : lastDoneIndex !== null ? `Slide ${slides[lastDoneIndex]?.slideIndex} done` : null

  return (
    <>
      <style>{`
        @keyframes thumbPulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
        @keyframes overlayFadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes checkPop { from { transform: scale(0); } to { transform: scale(1); } }
      `}</style>
      <AppLayout
        topBarTitle={
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              onClick={() => setStage(STAGES.OUTLINE)}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: 28, height: 28, border: 'none', background: 'none',
                cursor: 'pointer', color: '#888', borderRadius: 6, flexShrink: 0,
              }}
              onMouseEnter={e => { e.currentTarget.style.background = '#f0f0f0'; e.currentTarget.style.color = '#333' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#888' }}
            >
              <ChevronLeftIcon size={16} />
            </button>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#1f2937' }}>
              Step 3/3 <span style={{ color: '#999', margin: '0 4px' }}>&middot;</span>
              <span style={{ fontWeight: 400, color: '#666' }}>Creating presentation</span>
            </span>
          </div>
        }
      >
        {/* Progress bar */}
        <motion.div
          animate={{ opacity: presentationReady ? 0 : 1 }}
          transition={{ duration: 0.5 }}
          style={{ height: 3, background: '#e5e7eb', flexShrink: 0 }}
        >
          <div style={{ height: '100%', background: '#4F46E5', width: `${barProgress}%`, transition: 'width 0.4s ease' }} />
        </motion.div>

        {/* Main content */}
        <motion.div
          initial={false}
          animate={{ backgroundColor: presentationReady ? '#FDFDFD' : '#f9fafb' }}
          transition={{ duration: 0.5 }}
          style={{
            flex: 1, overflowY: 'auto', display: 'flex',
            flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            padding: '48px 24px',
          }}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            style={{ width: '100%', maxWidth: 768, marginBottom: 32 }}
          >
            {/* Heading */}
            <AnimatePresence>
              {!presentationReady && (
                <motion.div
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}
                >
                  <TemplafySpinner size="md" />
                  <span style={{ fontSize: 18, fontWeight: 700, color: '#1f2937', fontFamily: 'Garant, "Google Sans", "Plus Jakarta Sans", sans-serif' }}>
                    Creating presentation
                  </span>
                  <AnimatePresence mode="wait">
                    {subtitleText && (
                      <motion.span
                        key={subtitleKey}
                        initial={{ clipPath: 'inset(0 100% 0 0)' }}
                        animate={{ clipPath: 'inset(0 0% 0 0)' }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                        style={{ fontSize: 18, fontWeight: 700, color: '#737373', fontFamily: 'Garant, "Google Sans", "Plus Jakarta Sans", sans-serif', display: 'inline-block' }}
                      >
                        {subtitleText}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Card area */}
            <AnimatePresence mode="wait">
              {reviewPhase ? (
                <motion.div
                  key="review"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4 }}
                >
                  <ReviewCarousel
                    slides={slides}
                    totalSlides={total}
                    themeFolder={themeFolder}
                    reviewSlideIdx={reviewSlideIdx}
                    magPos={magPos}
                    presentationReady={presentationReady}
                    documentTitle={documentTitle}
                    downloaded={downloaded}
                    onDownload={() => setDownloaded(true)}
                    onBackToOutline={() => setStage(STAGES.OUTLINE)}
                    onCreateNew={() => resetFlow()}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="slides"
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  style={{
                    background: '#fff', borderRadius: 14,
                    border: '1px solid #e5e7eb',
                    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                    width: '100%', height: CARD_AREA_H, overflowY: 'auto',
                  }}
                >
                  {slides.map((slide, i) => (
                    <motion.div
                      key={slide.slideIndex}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.18, ease: 'easeOut', delay: 0.25 + i * 0.055 }}
                    >
                      <SlideRow
                        slide={slide}
                        totalSlides={total}
                        done={doneSet.has(i)}
                        themeFolder={themeFolder}
                      />
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </AppLayout>
      {!reviewPhase && (
        <button
          onClick={skipToReview}
          title="Skip to review"
          style={{
            position: 'fixed', bottom: 24, right: 24, zIndex: 99,
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '7px 13px 7px 10px',
            background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(8px)',
            border: '1px solid #e5e7eb', borderRadius: 999,
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            cursor: 'pointer', color: '#6b7280', fontSize: 12, fontWeight: 500,
          }}
          onMouseEnter={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#374151' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.85)'; e.currentTarget.style.color = '#6b7280' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M5.5 5v14l7-7-7-7zm8 0v14l7-7-7-7z"/>
          </svg>
          Skip to review
        </button>
      )}
      <AnimatePresence>
        {reviewPhase && !presentationReady && (
          <motion.button
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.25 }}
            onClick={() => { setPresentationReady(true); setReviewPct(100) }}
            style={{
              position: 'fixed', bottom: 24, right: 24, zIndex: 99,
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '7px 13px 7px 10px',
              background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(8px)',
              border: '1px solid #e5e7eb', borderRadius: 999,
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              cursor: 'pointer', color: '#6b7280', fontSize: 12, fontWeight: 500,
            }}
            onMouseEnter={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#374151' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.85)'; e.currentTarget.style.color = '#6b7280' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Skip to download
          </motion.button>
        )}
      </AnimatePresence>
    </>
  )
}

export default StepCreating
