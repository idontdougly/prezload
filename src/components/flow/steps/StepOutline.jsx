import { useState, useRef, useEffect, useMemo, useCallback, createContext, useContext } from 'react'
import { ChevronDown, GripVertical, MoreVertical, Loader2, X, Sparkles, Plus, Download, Square, ThumbsUp, ThumbsDown } from 'lucide-react'
import { CheckIcon } from '../../icons/CheckIcon'
import { ArrowUpIcon } from '../../icons/ArrowUpIcon'
import { ChevronLeftIcon } from '../../icons/ChevronIcons'
import { motion, AnimatePresence } from 'framer-motion'
import { useDocument, STAGES } from '../../../contexts/DocumentContext'
import { AppLayout } from '../../layout/AppLayout'
import { ModeThemeRow } from './StepSelection'
import { MissionControl } from '../../progress/ProgressConcepts'
import { InlineQuestionForm } from '../../shared/InlineQuestionForm'
import { processChatMessage, isInitialized, initGemini } from '../../../services/gemini'
import { ThemeDrawer, THEMES } from '../../shared/ThemeDrawer'
import { ConfirmDialog } from '../../shared/ConfirmDialog'

const MODES = ['Quick', 'Balanced', 'Thorough']
const MODE_TOOLTIPS = {
  'Quick': 'A decent draft',
  'Balanced': 'More polished',
  'Thorough': 'Best quality',
}

/* ── Blue spinner ── */
let spinnerCounter = 0
function BlueSpinner() {
  const id = useRef(`spinner-${spinnerCounter++}`).current
  const delay = useRef(`-${(Math.random() * 1.5).toFixed(2)}s`).current
  const rotDelay = useRef(`-${(Math.random() * 2).toFixed(2)}s`).current
  return (
    <svg stroke="hsl(228, 97%, 42%)" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" style={{ width: 14, height: 14, flexShrink: 0 }}>
      <g>
        <circle cx="12" cy="12" r="9.5" fill="none" strokeWidth="2" strokeLinecap="round">
          <animate attributeName="stroke-dasharray" dur="1.5s" calcMode="spline" values="0 150;42 150;42 150;42 150" keyTimes="0;0.475;0.95;1" keySplines="0.42,0,0.58,1;0.42,0,0.58,1;0.42,0,0.58,1" repeatCount="indefinite" begin={delay}/>
          <animate attributeName="stroke-dashoffset" dur="1.5s" calcMode="spline" values="0;-16;-59;-59" keyTimes="0;0.475;0.95;1" keySplines="0.42,0,0.58,1;0.42,0,0.58,1;0.42,0,0.58,1" repeatCount="indefinite" begin={delay}/>
        </circle>
        <animateTransform attributeName="transform" type="rotate" dur="2s" values="0 12 12;360 12 12" repeatCount="indefinite" begin={rotDelay}/>
      </g>
    </svg>
  )
}

/* ── Pulsing blue dot (ripple style) ── */
function PulsingDot() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes blue-ripple {
          0% { opacity: 1; transform: scale(0.3); }
          40% { opacity: 1; transform: scale(0.5); }
          100% { opacity: 0; transform: scale(1); }
        }
      `}} />
      <span style={{
        position: 'relative',
        width: 10, height: 10, flexShrink: 0,
        display: 'inline-block',
        overflow: 'visible',
      }}>
        <span style={{
          position: 'absolute', inset: 0, borderRadius: '50%',
          background: '#3355F5',
          animation: 'blue-ripple 1.8s cubic-bezier(0.215, 0.61, 0.355, 1) infinite',
        }} />
        <span style={{
          position: 'absolute', inset: 0, borderRadius: '50%',
          background: '#3355F5',
          animation: 'blue-ripple 1.8s cubic-bezier(0.215, 0.61, 0.355, 1) infinite',
          animationDelay: '-0.9s',
        }} />
      </span>
    </>
  )
}

/* ── Logo animation (white version for dark card) ── */
function LogoAnimationWhite() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 19.37 36" style={{ width: '14px', height: '26px', flexShrink: 0, color: '#1f2937', overflow: 'visible' }}>
      <style dangerouslySetInnerHTML={{ __html: `
        .ol-logo { fill: currentColor; stroke-width: 0px; }
        .ol-push-g { animation: ol-push 11s ease-in-out 2s infinite; }
        .ol-squeeze-g { animation: ol-squeeze 11s ease-in-out 2s infinite; transform-origin: 4.05px 35.77px; }
        .ol-morph-tl { animation: ol-morph-square 11s ease-in-out 2s infinite; }
        .ol-morph-bl { animation: ol-morph-pill 11s ease-in-out 2s infinite; }
        .ol-flip-g { animation: ol-flip 11s ease-in-out 2s infinite; transform-origin: 15.32px 8.29px; }
        .ol-skew-p2 { animation: ol-skew 11s ease-in-out 2s infinite; transform-origin: 15.32px 8.29px; }
        .ol-morph-br { animation: ol-morph-circle 11s ease-in-out 2s infinite, ol-rotate-br 11s ease-in-out 2s infinite; transform-origin: 15.33px 24.01px; }
        @keyframes ol-push { 0% { transform: translateY(0); } 3% { transform: translateY(6px); } 4.5% { transform: translateY(-2px); } 5% { transform: translateY(0); } 36% { transform: translateY(0); } 38% { transform: translateY(6px); } 40% { transform: translateY(-2px); } 41% { transform: translateY(0); } 64% { transform: translateY(0); } 100% { transform: translateY(0); } }
        @keyframes ol-squeeze { 0% { transform: scaleY(1); } 3% { transform: scaleY(0.82); } 4.5% { transform: scaleY(1.07); } 5% { transform: scaleY(1); } 36% { transform: scaleY(1); } 38% { transform: scaleY(0.82); } 40% { transform: scaleY(1.07); } 41% { transform: scaleY(1); } 64% { transform: scaleY(1); } 100% { transform: scaleY(1); } }
        @keyframes ol-morph-circle { 0% { d: path("M13.76,21.64 C12.39,23.01 11.53,24.91 11.53,27.01 C11.53,27.01 11.53,28.59 11.53,28.59 C11.53,28.59 19.14,28.59 19.14,28.59 C19.14,28.59 19.14,19.43 19.14,19.43 C17.04,19.43 15.14,20.28 13.76,21.65Z"); } 3% { d: path("M13.76,21.64 C12.39,23.01 11.53,24.91 11.53,27.01 C11.53,27.01 11.53,28.59 11.53,28.59 C11.53,28.59 19.14,28.59 19.14,28.59 C19.14,28.59 19.14,19.43 19.14,19.43 C17.04,19.43 15.14,20.28 13.76,21.65Z"); } 6% { d: path("M12.84,20.25 C10.64,21.71 10.17,24.72 11.80,26.79 C11.99,27.04 12.22,27.27 12.46,27.47 C14.12,28.84 16.56,28.85 18.21,27.47 C20.38,25.66 20.38,22.36 18.21,20.55 C16.69,19.28 14.49,19.16 12.84,20.25Z"); } 8% { d: path("M14.04,22.13 C12.87,23.30 12.16,25.06 12.10,27.08 C12.07,26.94 12.03,28.59 12.03,28.59 C12.03,28.59 19.40,28.59 19.40,28.59 C19.40,28.59 19.40,19.18 19.40,19.18 C17.18,19.18 15.19,20.13 14.04,22.13Z"); } 9% { d: path("M13.76,21.64 C12.39,23.01 11.53,24.91 11.53,27.01 C11.53,27.01 11.53,28.59 11.53,28.59 C11.53,28.59 19.14,28.59 19.14,28.59 C19.14,28.59 19.14,19.43 19.14,19.43 C17.04,19.43 15.14,20.28 13.76,21.65Z"); } 64% { d: path("M13.76,21.64 C12.39,23.01 11.53,24.91 11.53,27.01 C11.53,27.01 11.53,28.59 11.53,28.59 C11.53,28.59 19.14,28.59 19.14,28.59 C19.14,28.59 19.14,19.43 19.14,19.43 C17.04,19.43 15.14,20.28 13.76,21.65Z"); } 100% { d: path("M13.76,21.64 C12.39,23.01 11.53,24.91 11.53,27.01 C11.53,27.01 11.53,28.59 11.53,28.59 C11.53,28.59 19.14,28.59 19.14,28.59 C19.14,28.59 19.14,19.43 19.14,19.43 C17.04,19.43 15.14,20.28 13.76,21.65Z"); } }
        @keyframes ol-skew { 0% { transform: skewX(0deg); } 7% { transform: skewX(0deg); } 10% { transform: skewX(20deg); } 12% { transform: skewX(-5deg); } 12.5% { transform: skewX(0deg); } 32% { transform: skewX(0deg); } 35% { transform: skewX(20deg); } 37% { transform: skewX(-5deg); } 37.5% { transform: skewX(0deg); } 64% { transform: skewX(0deg); } 100% { transform: skewX(0deg); } }
        @keyframes ol-morph-pill { 0% { d: path("M7.87,35.77 C7.87,35.77 7.87,27.04 7.87,27.04 C7.87,22.83 4.45,19.42 0.23,19.42 C0.23,19.42 0.23,28.15 0.23,28.15 C0.23,32.36 3.65,35.77 7.87,35.77Z"); } 11% { d: path("M7.87,35.77 C7.87,35.77 7.87,27.04 7.87,27.04 C7.87,22.83 4.45,19.42 0.23,19.42 C0.23,19.42 0.23,28.15 0.23,28.15 C0.23,32.36 3.65,35.77 7.87,35.77Z"); } 14% { d: path("M7.87,31.95 C7.87,31.95 7.87,23.24 7.87,23.24 C7.87,18.15 0.23,18.15 0.23,23.24 C0.23,23.24 0.23,31.95 0.23,31.95 C0.23,37.04 7.87,37.04 7.87,31.95Z"); } 15% { d: path("M7.87,36.00 C7.87,36.00 7.87,26.90 7.87,26.90 C7.87,22.60 4.50,19.20 0.10,19.20 C0.10,19.20 0.10,28.30 0.10,28.30 C0.10,32.50 3.60,36.00 7.87,36.00Z"); } 16% { d: path("M7.87,35.77 C7.87,35.77 7.87,27.04 7.87,27.04 C7.87,22.83 4.45,19.42 0.23,19.42 C0.23,19.42 0.23,28.15 0.23,28.15 C0.23,32.36 3.65,35.77 7.87,35.77Z"); } 64% { d: path("M7.87,35.77 C7.87,35.77 7.87,27.04 7.87,27.04 C7.87,22.83 4.45,19.42 0.23,19.42 C0.23,19.42 0.23,28.15 0.23,28.15 C0.23,32.36 3.65,35.77 7.87,35.77Z"); } 100% { d: path("M7.87,35.77 C7.87,35.77 7.87,27.04 7.87,27.04 C7.87,22.83 4.45,19.42 0.23,19.42 C0.23,19.42 0.23,28.15 0.23,28.15 C0.23,32.36 3.65,35.77 7.87,35.77Z"); } }
        @keyframes ol-flip { 0% { transform: scaleX(1); } 15% { transform: scaleX(1); } 18% { transform: scaleX(-1); } 19% { transform: scaleX(1.1); } 20% { transform: scaleX(1); } 47% { transform: scaleX(1); } 50% { transform: scaleX(-1); } 52% { transform: scaleX(1.1); } 53% { transform: scaleX(1); } 64% { transform: scaleX(1); } 100% { transform: scaleX(1); } }
        @keyframes ol-morph-square { 0% { d: path("M5.62,14.34 C6.99,12.97 7.85,11.07 7.85,8.97 C7.85,8.97 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C2.34,16.55 4.24,15.70 5.62,14.33Z"); } 19% { d: path("M5.62,14.34 C6.99,12.97 7.85,11.07 7.85,8.97 C7.85,8.97 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C2.34,16.55 4.24,15.70 5.62,14.33Z"); } 22% { d: path("M7.85,16.55 C7.85,16.55 7.85,8.97 7.85,8.97 C7.85,8.97 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C0.24,16.55 7.85,16.55 7.85,16.55Z"); } 24% { d: path("M5.62,14.34 C6.99,12.97 7.85,11.07 7.85,8.97 C7.85,8.97 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C2.34,16.55 4.24,15.70 5.62,14.33Z"); } 64% { d: path("M5.62,14.34 C6.99,12.97 7.85,11.07 7.85,8.97 C7.85,8.97 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C2.34,16.55 4.24,15.70 5.62,14.33Z"); } 100% { d: path("M5.62,14.34 C6.99,12.97 7.85,11.07 7.85,8.97 C7.85,8.97 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C2.34,16.55 4.24,15.70 5.62,14.33Z"); } }
        @keyframes ol-rotate-br { 0% { transform: rotate(0deg); } 22% { transform: rotate(0deg); } 28% { transform: rotate(360deg); } 30% { transform: rotate(360deg); } 51% { transform: rotate(360deg); } 57% { transform: rotate(720deg); } 61% { transform: rotate(720deg); } 64% { transform: rotate(720deg); } 100% { transform: rotate(720deg); } }
      `}} />
      <path className="ol-logo ol-morph-br" d="M13.76,21.64 C12.39,23.01 11.53,24.91 11.53,27.01 C11.53,27.01 11.53,28.59 11.53,28.59 C11.53,28.59 19.14,28.59 19.14,28.59 C19.14,28.59 19.14,19.43 19.14,19.43 C17.04,19.43 15.14,20.28 13.76,21.65Z"/>
      <g className="ol-flip-g"><path className="ol-logo ol-skew-p2" d="M11.5.21v8.73c0,4.21,3.42,7.62,7.64,7.62V7.83c0-4.21-3.42-7.62-7.64-7.62Z"/></g>
      <g className="ol-push-g"><path className="ol-logo ol-morph-tl" d="M5.62,14.34 C6.99,12.97 7.85,11.07 7.85,8.97 C7.85,8.97 7.85,7.39 7.85,7.39 C7.85,7.39 0.24,7.39 0.24,7.39 C0.24,7.39 0.24,16.55 0.24,16.55 C2.34,16.55 4.24,15.70 5.62,14.33Z"/></g>
      <g className="ol-squeeze-g"><path className="ol-logo ol-morph-bl" d="M7.87,35.77 C7.87,35.77 7.87,27.04 7.87,27.04 C7.87,22.83 4.45,19.42 0.23,19.42 C0.23,19.42 0.23,28.15 0.23,28.15 C0.23,32.36 3.65,35.77 7.87,35.77Z"/></g>
    </svg>
  )
}

/* ── Phase text pools ── */
const PHASE_1 = [
  'Reading through the current context...',
  'Surfacing best practice parameters...',
  'Checking what the document type calls for...',
  'Pulling in available context...',
  'Reviewing the current state...',
  'Scanning for relevant signals...',
  'Checking what\'s been explicitly stated...',
  'Surfacing structural conventions for this document type...',
  'Pulling in what\'s been captured so far...',
  'Reviewing the available inputs...',
  'Checking what\'s been stated versus inferred...',
  'Surfacing relevant document patterns...',
  'Checking what this document type typically requires...',
  'Reviewing what\'s available before proceeding...',
  'Surfacing defaults for this section type...',
  'Looking at what\'s been defined so far...',
  'Referencing standard structure for this document type...',
  'Checking for any explicit instructions...',
  'Surfacing applicable conventions...',
  'Looking at what\'s defined and what isn\'t...',
  'Checking for context that affects this section...',
  'Reviewing what\'s known at this point...',
  'Surfacing the typical requirements for this section...',
  'Checking whether defaults apply here...',
  'Looking at what can be determined from the inputs...',
  'Scanning for anything that narrows the scope...',
  'Referencing known patterns for this document type...',
  'Checking what\'s implicit in the document type itself...',
  'Pulling in best practice structure for this section...',
  'Reviewing what\'s been captured and what\'s still open...',
  'Surfacing what this section typically needs to accomplish...',
  'Checking for any signals that override the defaults...',
  'Looking at what\'s certain versus what needs to be inferred...',
  'Scanning the available context for structural cues...',
  'Referencing standard content parameters for this section...',
  'Checking what the document type implies about this section...',
  'Pulling in the defaults while accounting for what\'s known...',
  'Reviewing whether there\'s enough to proceed or more inference is needed...',
]

const PHASE_2 = [
  'Thinking...',
  'Hmm, considering what belongs here...',
  'Working out the talking points...',
  'Not sure yet, thinking...',
  'Hmm, there might be a better framing...',
  'Considering how much detail is warranted here...',
  'Wondering if this warrants its own section...',
  'This could resolve a few ways, thinking...',
  'Hmm, not quite there yet...',
  'Cross-referencing with the other sections...',
  'Checking whether this overlaps with adjacent sections...',
  'Reconciling the inferred answers with the explicit ones...',
  'Weighing the structure against document type conventions...',
  'Checking the context doesn\'t pull in a different direction...',
  'Hmm, there\'s something in the context worth considering here...',
  'Validating this section is consistent with the rest...',
  'Considering what to surface versus leave implicit...',
  'Checking the scope before committing to a structure...',
  'Hmm, need to make sure this doesn\'t duplicate what\'s planned elsewhere...',
  'Thinking about the right level of specificity here...',
  'Reconciling the explicit and inferred signals...',
  'Considering whether this merges better with the next section...',
  'Checking other sections for overlapping content...',
  'Hmm, this might be redundant, reconsidering...',
  'Wondering if this warrants a standalone section...',
  'This overlaps with what\'s planned later, revising...',
  'Considering whether to fold this into the previous section...',
  'Hmm, too similar to what comes next, rethinking...',
  'Checking whether this pulls the document in a different direction...',
  'Considering splitting this into two distinct sections...',
  'This feels too broad, narrowing the scope...',
  'Hmm, this duplicates something elsewhere, revising...',
  'Wondering if this section is load-bearing or supplementary...',
  'Checking if the section before this already covers this ground...',
  'Considering whether this belongs earlier in the document...',
  'Hmm, the sequencing might be off, reconsidering...',
  'This could be consolidated, thinking about the right approach...',
  'Checking whether this section adds distinct value...',
  'Hmm, the scope is drifting, pulling it back...',
  'Considering whether this is better as a subsection...',
  'Something feels off about the ordering, revising...',
]

const PHASE_3 = [
  'Locking in the structure...',
  'That holds, moving on...',
  'Consistent with the rest of the document, finalising...',
  'No conflicts with adjacent sections, committing...',
  'That resolves correctly, locking it in...',
  'Explicit and inferred signals align, finalising...',
  'Structure checks out, moving on...',
  'That\'s coherent, committing...',
  'Context accounted for, finalising...',
  'No overlap detected, locking it in...',
  'That\'s the right call given the context...',
  'Converging on the right structure, finalising...',
  'Scope is well-defined, moving on...',
  'That reconciles cleanly, committing...',
  'Nothing contradicts this, locking it in...',
  'Looks internally consistent, finalising...',
  'Tightening the section structure...',
  'Checking internal consistency across sections...',
  'Validating the flow holds end to end...',
  'Trimming anything that doesn\'t pull its weight...',
  'Locking down the section boundaries...',
  'Making sure nothing is duplicated across the outline...',
  'Final check on structural coherence...',
  'Confirming the sequencing logic holds...',
  'Closing any remaining gaps in the outline...',
  'Verifying the sections resolve without overlap...',
  'Hardening the structure before committing...',
  'Final pass on section dependencies...',
  'Confirming nothing contradicts across sections...',
  'Resolving any remaining ambiguity in the structure...',
  'Locking in the final section order...',
  'Validating nothing has been left underspecified...',
  'Final coherence check before generation...',
  'Committing the outline structure...',
]

const PHASES = [PHASE_1, PHASE_2, PHASE_3]

const LAYOUT_PHASE_1 = [
  'Evaluating section layouts...',
  'Analysing layout requirements...',
  'Mapping content types to layout templates...',
  'Identifying layout constraints...',
  'Checking content density per section...',
  'Determining visual weight requirements...',
  'Resolving structural layout rules...',
]

const LAYOUT_PHASE_2 = [
  'Scoring layout candidates...',
  'Checking visual balance across sections...',
  'Validating layout selections...',
  'Identifying layout conflicts...',
  'Reconciling layout choices with document structure...',
  'Applying layout heuristics...',
  'Finalising layout pass...',
]

const LAYOUT_PHASES = [LAYOUT_PHASE_1, LAYOUT_PHASE_2]


const THEME_FOLDERS = {
  minimalist: 'Minimalist',
  colourful: 'Colourful',
  professional: 'Professional',
}

/* ── Slide thumbnail ── */
function SlideThumb({ title, slideIndex = 1, themeFolder, globalIndex, finalized = false, onClick }) {
  return (
    <div
      data-slide-thumb={globalIndex != null ? globalIndex : ''}
      onClick={onClick}
      style={{ display: 'flex', flexDirection: 'column', gap: 6, cursor: onClick ? 'pointer' : 'default' }}
    >
      <div style={{
        borderRadius: 4,
        overflow: 'hidden',
        border: '1px solid #e5e5e5',
        aspectRatio: '16/9',
        position: 'relative',
      }}>
        <img
          src={`/themes/${themeFolder}/Slide${slideIndex}.jpeg`}
          alt={title}
          style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }}
        />
        {/* Finalized overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'rgba(51, 85, 245, 0.12)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: finalized ? 1 : 0,
          transition: 'opacity 0.4s ease',
          pointerEvents: 'none',
        }}>
          <div style={{
            width: 28, height: 28, borderRadius: '50%',
            background: 'rgba(255,255,255,0.95)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            transform: finalized ? 'scale(1)' : 'scale(0.5)',
            transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}>
            <CheckIcon size={14} color="#3355F5" />
          </div>
        </div>
      </div>
      <span style={{
        fontSize: 12,
        color: '#555',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      }}>
        {title}
      </span>
    </div>
  )
}

// Shared set of first words currently displayed across all PhasedStatus instances
const UsedFirstWordsContext = createContext({ current: new Set() })

function getFirstWord(text) {
  return (text || '').split(/[\s,]/)[0].toLowerCase()
}

function pickFrom(pool, usedFirstWords) {
  if (!usedFirstWords || usedFirstWords.size === 0) {
    return pool[Math.floor(Math.random() * pool.length)]
  }
  // Try to find a text whose first word isn't already shown
  const candidates = pool.filter(t => !usedFirstWords.has(getFirstWord(t)))
  const source = candidates.length > 0 ? candidates : pool
  return source[Math.floor(Math.random() * source.length)]
}

/* ── Logo spinner (header size) ── */
function LogoSpinnerHeader() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 19.37 36" style={{ width: '14px', height: '26px', flexShrink: 0, color: '#1f2937', overflow: 'visible' }}>
      <style dangerouslySetInnerHTML={{ __html: `
        .lsh-orbit { animation: lsh-orbit 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite; transform-origin: 9.685px 18px; }
        .lsh-orbit-slow { animation: lsh-orbit 1.5s cubic-bezier(0.6, 0, 0.2, 1) infinite; transform-origin: 9.685px 18px; }
        .lsh-short { fill: currentColor; stroke-width: 0px; animation: lsh-short-spin 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
        .lsh-short-br { transform-origin: 14.87px 24.81px; }
        .lsh-short-tl { transform-origin: 4.5px 11.17px; }
        .lsh-long { fill: currentColor; stroke-width: 0px; animation: lsh-self-spin 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
        .lsh-long-tr { transform-origin: 15.32px 8.29px; }
        .lsh-long-bl { transform-origin: 4.05px 27.7px; }
        .lsh-radial-br { animation: lsh-radial-br 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
        .lsh-radial-tl { animation: lsh-radial-tl 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
        @keyframes lsh-radial-br { 0% { transform: translate(0, 0); } 37% { transform: translate(1.5px, 2px); } 75% { transform: translate(0, 0); } 100% { transform: translate(0, 0); } }
        @keyframes lsh-radial-tl { 0% { transform: translate(0, 0); } 37% { transform: translate(-1.5px, -2px); } 75% { transform: translate(0, 0); } 100% { transform: translate(0, 0); } }
        @keyframes lsh-short-spin { 0% { transform: rotate(0deg); } 75% { transform: rotate(360deg); } 100% { transform: rotate(360deg); } }
        @keyframes lsh-orbit { 0% { transform: rotate(0deg); } 75% { transform: rotate(180deg); } 100% { transform: rotate(180deg); } }
        @keyframes lsh-self-spin { 0% { transform: rotate(0deg); } 75% { transform: rotate(180deg); } 100% { transform: rotate(180deg); } }
      `}} />
      <g className="lsh-orbit-slow"><g className="lsh-radial-br"><path className="lsh-short lsh-short-br" d="M13.76,21.64c-1.37,1.37-2.23,3.27-2.23,5.37v1.58h7.61v-9.16c-2.1,0-4,.85-5.38,2.22Z"/></g></g>
      <g className="lsh-orbit"><path className="lsh-long lsh-long-tr" d="M11.5.21v8.73c0,4.21,3.42,7.62,7.64,7.62V7.83c0-4.21-3.42-7.62-7.64-7.62Z"/></g>
      <g className="lsh-orbit-slow"><g className="lsh-radial-tl"><path className="lsh-short lsh-short-tl" d="M5.62,14.34c1.37-1.37,2.23-3.27,2.23-5.37v-1.58H.24v9.16c2.1,0,4-.85,5.38-2.22Z"/></g></g>
      <g className="lsh-orbit"><path className="lsh-long lsh-long-bl" d="M7.87,35.77v-8.73c0-4.21-3.42-7.62-7.64-7.62v8.73c0,4.21,3.42,7.62,7.64,7.62Z"/></g>
    </svg>
  )
}

/* ── Logo spinner (inline, for card loaders) ── */
function LogoSpinner() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 19.37 36" style={{ width: '13px', height: '24px', flexShrink: 0, overflow: 'visible' }}>
      <style dangerouslySetInnerHTML={{ __html: `
        .ls-orbit { animation: ls-orbit 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite; transform-origin: 9.685px 18px; }
        .ls-orbit-slow { animation: ls-orbit 1.5s cubic-bezier(0.6, 0, 0.2, 1) infinite; transform-origin: 9.685px 18px; }
        .ls-short { fill: currentColor; stroke-width: 0px; animation: ls-short-spin 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
        .ls-short-br { transform-origin: 14.87px 24.81px; }
        .ls-short-tl { transform-origin: 4.5px 11.17px; }
        .ls-long { fill: currentColor; stroke-width: 0px; animation: ls-self-spin 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
        .ls-long-tr { transform-origin: 15.32px 8.29px; }
        .ls-long-bl { transform-origin: 4.05px 27.7px; }
        .ls-radial-br { animation: ls-radial-br 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
        .ls-radial-tl { animation: ls-radial-tl 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
        @keyframes ls-radial-br { 0% { transform: translate(0, 0); } 37% { transform: translate(1.5px, 2px); } 75% { transform: translate(0, 0); } 100% { transform: translate(0, 0); } }
        @keyframes ls-radial-tl { 0% { transform: translate(0, 0); } 37% { transform: translate(-1.5px, -2px); } 75% { transform: translate(0, 0); } 100% { transform: translate(0, 0); } }
        @keyframes ls-short-spin { 0% { transform: rotate(0deg); } 75% { transform: rotate(360deg); } 100% { transform: rotate(360deg); } }
        @keyframes ls-orbit { 0% { transform: rotate(0deg); } 75% { transform: rotate(180deg); } 100% { transform: rotate(180deg); } }
        @keyframes ls-self-spin { 0% { transform: rotate(0deg); } 75% { transform: rotate(180deg); } 100% { transform: rotate(180deg); } }
      `}} />
      <g className="ls-orbit-slow"><g className="ls-radial-br"><path className="ls-short ls-short-br" d="M13.76,21.64c-1.37,1.37-2.23,3.27-2.23,5.37v1.58h7.61v-9.16c-2.1,0-4,.85-5.38,2.22Z"/></g></g>
      <g className="ls-orbit"><path className="ls-long ls-long-tr" d="M11.5.21v8.73c0,4.21,3.42,7.62,7.64,7.62V7.83c0-4.21-3.42-7.62-7.64-7.62Z"/></g>
      <g className="ls-orbit-slow"><g className="ls-radial-tl"><path className="ls-short ls-short-tl" d="M5.62,14.34c1.37-1.37,2.23-3.27,2.23-5.37v-1.58H.24v9.16c2.1,0,4-.85,5.38-2.22Z"/></g></g>
      <g className="ls-orbit"><path className="ls-long ls-long-bl" d="M7.87,35.77v-8.73c0-4.21-3.42-7.62-7.64-7.62v8.73c0,4.21,3.42,7.62,7.64,7.62Z"/></g>
    </svg>
  )
}

// Context to track whether all cards are loaded
const AllCardsLoadedContext = createContext({ current: false })

/* ── Phased status text with crossfade ── */
function PhasedStatus({ startDelay = 0, layoutMode = false, layoutHit = false, allLoaded = false, allCardsLoaded = false, readyForLayouts = false }) {
  const usedFirstWordsRef = useContext(UsedFirstWordsContext)
  const myWordRef = useRef(null)
  const showTextRef = useRef(null)
  const [textA, setTextA] = useState(() => {
    const t = pickFrom(PHASE_1, usedFirstWordsRef.current)
    myWordRef.current = getFirstWord(t)
    usedFirstWordsRef.current.add(myWordRef.current)
    return t
  })
  const [textB, setTextB] = useState('')
  const [showA, setShowA] = useState(true)
  const showARef = useRef(true)
  const [spinnerVisible, setSpinnerVisible] = useState(allCardsLoaded)
  const layoutModeRef = useRef(layoutMode)
  const layoutStartRef = useRef(null)
  const readyForLayoutsRef = useRef(readyForLayouts)
  const advanceRef = useRef(null)

  useEffect(() => {
    layoutModeRef.current = layoutMode
    if (layoutMode && !layoutStartRef.current) {
      layoutStartRef.current = Date.now()
    }
  }, [layoutMode])

  useEffect(() => {
    readyForLayoutsRef.current = readyForLayouts
  }, [readyForLayouts])

  // Show spinner immediately when all cards are loaded
  useEffect(() => {
    if (allCardsLoaded) setSpinnerVisible(true)
  }, [allCardsLoaded])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (myWordRef.current) usedFirstWordsRef.current.delete(myWordRef.current)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let timeout
    let startTimeout

    startTimeout = setTimeout(() => {
      setSpinnerVisible(true)
      const startTime = Date.now()
      let currentPhase = 0

      const showText = (text) => {
        // Update shared first-word tracking
        const newWord = getFirstWord(text)
        if (myWordRef.current) usedFirstWordsRef.current.delete(myWordRef.current)
        myWordRef.current = newWord
        usedFirstWordsRef.current.add(newWord)

        if (showARef.current) {
          setTextB(text)
          requestAnimationFrame(() => { setShowA(false); showARef.current = false })
        } else {
          setTextA(text)
          requestAnimationFrame(() => { setShowA(true); showARef.current = true })
        }
      }
      showTextRef.current = showText

      const advance = () => {
        // Stop cycling when ready for layouts - but not once layout mode starts
        if (readyForLayoutsRef.current && !layoutModeRef.current) return

        // If in layout mode, use layout-specific phases
        if (layoutModeRef.current) {
          const layoutElapsed = Date.now() - (layoutStartRef.current || Date.now())
          const layoutPhaseIdx = layoutElapsed < 10000 ? 0 : 1
          const nextText = pickFrom(LAYOUT_PHASES[layoutPhaseIdx], usedFirstWordsRef.current)
          const duration = 3000 + Math.random() * 4000
          showText(nextText)
          timeout = setTimeout(advance, duration)
          return
        }

        const elapsed = Date.now() - startTime

        // Phase 1 for first 30s, Phase 2 from 30-60s, Phase 3 after 60s
        let targetPhase
        if (elapsed < 30000) targetPhase = 0
        else if (elapsed < 60000) targetPhase = 1
        else targetPhase = 2

        // Allow phase to advance but not go backwards
        if (targetPhase > currentPhase) currentPhase = targetPhase

        const nextText = pickFrom(PHASES[currentPhase], usedFirstWordsRef.current)
        const isShort = currentPhase === 1 && (nextText === 'Thinking...' || nextText === 'Not sure yet, thinking...')
        const duration = isShort
          ? 800 + Math.random() * 2400
          : 2000 + Math.random() * 5000

        showText(nextText)
        timeout = setTimeout(advance, duration)
      }

      advanceRef.current = advance
      const firstDuration = 2000 + Math.random() * 4000
      timeout = setTimeout(advance, firstDuration)
    }, startDelay)

    return () => {
      clearTimeout(startTimeout)
      clearTimeout(timeout)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Show "Ready for layouts" before layout phase starts
  useEffect(() => {
    if (!readyForLayouts || !showTextRef.current) return
    showTextRef.current('Ready for layouts')
  }, [readyForLayouts])

  // Restart text cycling when layout mode starts (was paused by readyForLayouts)
  useEffect(() => {
    if (!layoutMode || !advanceRef.current) return
    // Small random delay so cards don't all switch at once
    const timer = setTimeout(() => advanceRef.current(), Math.random() * 2000)
    return () => clearTimeout(timer)
  }, [layoutMode])

  // Flash "Testing layout..." briefly, then show a random layout-phase text
  useEffect(() => {
    if (!layoutHit || !showTextRef.current) return
    showTextRef.current('Testing layout...')
    const timer = setTimeout(() => {
      if (!showTextRef.current) return
      showTextRef.current(pickFrom(LAYOUT_PHASE_2, usedFirstWordsRef.current))
    }, 1500)
    return () => clearTimeout(timer)
  }, [layoutHit]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        opacity: spinnerVisible ? 1 : 0,
        transition: 'opacity 0.3s ease',
      }}
    >
      <span style={{ transition: 'opacity 0.3s ease', opacity: (readyForLayouts && !layoutMode) ? 0 : 1, overflow: 'visible', display: 'inline-flex' }}><PulsingDot /></span>
      <span style={{ position: 'relative', fontSize: 13, height: 18, fontStyle: (readyForLayouts && !layoutMode) ? 'normal' : 'italic' }}>
        <span style={{
          color: '#1f2937',
          position: 'absolute',
          left: 0,
          top: 0,
          whiteSpace: 'nowrap',
          transition: 'opacity 0.5s ease',
          opacity: showA ? 1 : 0,
        }}>
          {textA}
        </span>
        <span style={{
          color: '#1f2937',
          position: 'absolute',
          left: 0,
          top: 0,
          whiteSpace: 'nowrap',
          transition: 'opacity 0.5s ease',
          opacity: showA ? 0 : 1,
        }}>
          {textB}
        </span>
      </span>
    </span>
  )
}

/* ── Accordion animation helper ── */
function AccordionBody({ isOpen, children }) {
  const contentRef = useRef(null)
  const [height, setHeight] = useState(0)

  useEffect(() => {
    if (contentRef.current) {
      setHeight(contentRef.current.scrollHeight)
    }
  }, [isOpen, children])

  return (
    <div
      style={{
        overflow: 'hidden',
        maxHeight: isOpen ? height : 0,
        transition: 'max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      <div ref={contentRef}>{children}</div>
    </div>
  )
}

/* ── Single accordion row ── */
function AccordionRow({ isOpen, index, pulse, layoutHit, layoutMode, allLoaded, allCardsLoaded, outlineComplete, preLayoutPhase, skipToLayouts, themeFolder, finalizingPhase, finalizedSlides, expandAll, expandToggle, sectionData, onSlideClick, slideStartIndex }) {
  const startDelay = useMemo(() => index * (1600 + Math.random() * 800), [index])
  // Rows start visible immediately - no blank frame during morph animation
  const [visible, setVisible] = useState(true)
  const [scale, setScale] = useState(1)
  const [activated, setActivated] = useState(skipToLayouts)
  const [expanded, setExpanded] = useState(true)
  const [headerHovered, setHeaderHovered] = useState(false)

  // Sync with global expand/collapse toggle
  useEffect(() => {
    if (expandToggle > 0) setExpanded(expandAll)
  }, [expandToggle, expandAll])
  const [readyForLayouts, setReadyForLayouts] = useState(false)
  // Randomised order for "Ready for layouts" - each card gets a random delay
  const readyDelay = useMemo(() => Math.random() * 8000, [])

  // Stagger activation from top to bottom when allCardsLoaded becomes true
  useEffect(() => {
    if (!allCardsLoaded) return
    const delay = index * (1200 + Math.random() * 500)
    const timer = setTimeout(() => setActivated(true), delay)
    return () => clearTimeout(timer)
  }, [allCardsLoaded, index])

  // Show "Ready for layouts" at a random time during pre-layout phase
  useEffect(() => {
    if (!preLayoutPhase) return
    const timer = setTimeout(() => setReadyForLayouts(true), readyDelay)
    return () => clearTimeout(timer)
  }, [preLayoutPhase, readyDelay])

  // Immediately show if skip mode activates
  useEffect(() => {
    if (skipToLayouts) {
      setVisible(true)
      setActivated(true)
    }
  }, [skipToLayouts])

  useEffect(() => {
    if (skipToLayouts) return
    const timer = setTimeout(() => setVisible(true), startDelay)
    return () => clearTimeout(timer)
  }, [startDelay])

  useEffect(() => {
    if (!pulse || !visible || readyForLayouts || outlineComplete) return
    const delay = index * 100
    const timer = setTimeout(() => {
      setScale(1.02)
      setTimeout(() => setScale(1), 300)
    }, delay)
    return () => clearTimeout(timer)
  }, [pulse, visible, index, readyForLayouts])

  // Gentle breathing zoom when ready for layouts but layout selector hasn't started
  const breathing = readyForLayouts && !layoutMode && !outlineComplete

  // Pulse when a layout lands on this card
  useEffect(() => {
    if (!layoutHit || outlineComplete) return
    setScale(1.04)
    const timer = setTimeout(() => setScale(1), 400)
    return () => clearTimeout(timer)
  }, [layoutHit])

  return (
    <div
      style={{ position: 'relative' }}
      onMouseEnter={() => setHeaderHovered(true)}
      onMouseLeave={() => setHeaderHovered(false)}
    >
      <button
        style={{
          position: 'absolute',
          left: -32,
          top: 0,
          height: 64,
          width: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: (headerHovered && outlineComplete) ? 1 : 0,
          transition: 'opacity 0.2s ease',
          cursor: 'grab',
          background: 'none',
          border: 'none',
          borderRadius: 6,
          color: '#999',
          padding: 0,
          pointerEvents: (headerHovered && outlineComplete) ? 'auto' : 'none',
        }}
      >
        <GripVertical size={14} />
      </button>
      <div
        data-accordion-row
        className={breathing ? 'card-breathe-sync' : ''}
        style={{
          borderRadius: 6,
          overflow: 'hidden',
          boxShadow: '0px 0px 0px 1px rgba(41, 48, 56, 0.06), 0px 2px 4px rgba(41, 48, 56, 0.03), 0px 6px 12px rgba(41, 48, 56, 0.03)',
          background: breathing ? '#F9F9FE' : '#fff',
          opacity: visible ? 1 : 0,
          transform: breathing ? undefined : `translateY(${visible ? 0 : 8}px) scale(${scale})`,
          transition: breathing ? 'opacity 0.4s ease, background 0.5s ease' : 'opacity 0.4s ease, transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease, background 0.5s ease',
        }}
      >
        <div
          onClick={outlineComplete ? () => setExpanded(e => !e) : undefined}
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '0 16px',
            height: 64,
            cursor: outlineComplete ? 'pointer' : 'default',
          }}
        >

        <div style={{ flex: 1, minWidth: 0, position: 'relative', display: 'flex', alignItems: 'center', height: '100%', marginLeft: 4 }}>
          {outlineComplete ? (
            <span style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a' }}>
              {sectionData.title}
            </span>
          ) : (
            <>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)',
                transition: 'opacity 0.3s ease',
                opacity: activated ? 0 : 1,
                pointerEvents: activated ? 'none' : 'auto',
              }}>
                <BlueSpinner />
                <span style={{ fontSize: 13, fontStyle: 'italic', color: '#1f2937' }}>Loading section</span>
              </span>
              <span style={{
                position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)',
                transition: 'opacity 0.3s ease',
                opacity: activated ? 1 : 0,
                pointerEvents: activated ? 'auto' : 'none',
              }}>
                <PhasedStatus startDelay={0} layoutMode={layoutMode} layoutHit={layoutHit} allCardsLoaded={allCardsLoaded} readyForLayouts={readyForLayouts} />
              </span>
            </>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          {outlineComplete && (
            <button
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(27,27,27,0.05)'}
              onMouseLeave={e => e.currentTarget.style.background = 'none'}
              onMouseDown={e => e.currentTarget.style.background = 'rgba(27,27,27,0.1)'}
              onMouseUp={e => e.currentTarget.style.background = 'rgba(27,27,27,0.05)'}
              style={{
                display: 'flex', alignItems: 'center', gap: 4,
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: 13, fontWeight: 600, color: '#464646',
                padding: '0 8px', height: 24, borderRadius: 6,
              }}
            >
              <Plus size={13} />
              Add slide
            </button>
          )}
          <button
            onClick={outlineComplete ? (e) => e.stopPropagation() : undefined}
            onMouseEnter={outlineComplete ? e => e.currentTarget.style.background = 'rgba(27,27,27,0.05)' : undefined}
            onMouseLeave={outlineComplete ? e => e.currentTarget.style.background = 'none' : undefined}
            onMouseDown={outlineComplete ? e => e.currentTarget.style.background = 'rgba(27,27,27,0.1)' : undefined}
            onMouseUp={outlineComplete ? e => e.currentTarget.style.background = 'rgba(27,27,27,0.05)' : undefined}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: 28, height: 28, borderRadius: 6,
              background: 'none', border: 'none',
              color: outlineComplete ? '#666' : '#ccc',
              cursor: outlineComplete ? 'pointer' : 'default',
            }}
          >
            <MoreVertical size={16} />
          </button>
          <button
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: 28, height: 28, borderRadius: 6,
              background: 'none', border: 'none',
              cursor: outlineComplete ? 'pointer' : 'default',
            }}
            onMouseEnter={outlineComplete ? e => e.currentTarget.style.background = 'rgba(27,27,27,0.05)' : undefined}
            onMouseLeave={outlineComplete ? e => e.currentTarget.style.background = 'none' : undefined}
            onMouseDown={outlineComplete ? e => e.currentTarget.style.background = 'rgba(27,27,27,0.1)' : undefined}
            onMouseUp={outlineComplete ? e => e.currentTarget.style.background = 'rgba(27,27,27,0.05)' : undefined}
          >
            <ChevronDown
              size={16}
              color={outlineComplete ? '#666' : '#ccc'}
              style={{
                transform: (outlineComplete && expanded) ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.3s ease',
              }}
            />
          </button>
        </div>
      </div>

      <AccordionBody isOpen={finalizingPhase ? true : (outlineComplete ? expanded : isOpen)}>
        <div style={{ padding: '16px 24px 20px', borderTop: '1px solid #DFDFDF' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 16,
          }}>
            {sectionData.slides.map((slide, i) => {
              const globalIdx = (slideStartIndex || 0) + i
              return (
                <SlideThumb
                  key={i}
                  title={slide.title}
                  slideIndex={slide.slideIndex}
                  themeFolder={themeFolder}
                  globalIndex={globalIdx}
                  finalized={finalizedSlides ? finalizedSlides.has(globalIdx) : false}
                  onClick={outlineComplete ? () => onSlideClick?.({ sectionIndex: index, slideIndex: i, globalIndex: globalIdx }) : undefined}
                />
              )
            })}
          </div>
        </div>
      </AccordionBody>
      </div>
    </div>
  )
}

/* ── Ghost section phase texts ── */
const GHOST_DECIDING = [
  'Evaluating proposed section against document scope',
  'Checking section count against structural constraints',
  'Determining whether new section warrants standalone placement',
]
const GHOST_SOURCING = [
  'Pulling relevant signals from additional context',
  'Scanning collected answers for content candidates',
  'Attempting to isolate distinct content mass for new section',
]
const GHOST_RECONSIDERING = [
  'Content mass insufficient for standalone section',
  'Testing overlap with existing sections',
  'Identifying best candidate section for merge',
  'Scoring thematic proximity against section definitions',
]
const GHOST_MERGING = [
  'Folding content into existing section',
  'Reweighting section to absorb new material',
  'Adjusting outline order to reflect merged structure',
]
const GHOST_PHASES = [GHOST_DECIDING, GHOST_SOURCING, GHOST_RECONSIDERING, GHOST_MERGING]

/* ── Ghost accordion row with sequential phase text ── */
function GhostRow({ onDone, onBeforeRemove }) {
  const [text, setText] = useState(() => pickFrom(GHOST_DECIDING))
  const [opacity, setOpacity] = useState(0)

  useEffect(() => {
    // Fade in
    requestAnimationFrame(() => setOpacity(1))

    let phase = 0
    let timeout

    const advance = () => {
      phase++
      if (phase >= GHOST_PHASES.length) {
        // Show removing hint, wait 3s, then fade out and notify parent
        onBeforeRemove?.()
        timeout = setTimeout(() => {
          setOpacity(0)
          timeout = setTimeout(() => onDone?.(), 400)
        }, 3000)
        return
      }
      setText(pickFrom(GHOST_PHASES[phase]))
      const duration = 2000 + Math.random() * 2000
      timeout = setTimeout(advance, duration)
    }

    const firstDuration = 2000 + Math.random() * 2000
    timeout = setTimeout(advance, firstDuration)

    return () => clearTimeout(timeout)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      style={{
        borderRadius: 6,
        overflow: 'hidden',
        boxShadow: '0px 0px 0px 1px rgba(41, 48, 56, 0.06), 0px 2px 4px rgba(41, 48, 56, 0.03), 0px 6px 12px rgba(41, 48, 56, 0.03)',
        background: '#fff',
        opacity,
        transition: 'opacity 0.4s ease',
        maxHeight: opacity ? 64 : 0,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '0 16px',
          height: 64,
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24, flexShrink: 0, color: '#ccc', marginRight: 8 }}>
          <GripVertical size={12} />
        </span>
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24, borderRadius: 6, flexShrink: 0, marginRight: 12 }}>
          <ChevronDown size={16} color="#ccc" />
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <PulsingDot />
            <span style={{ fontSize: 13, fontStyle: 'italic', color: '#1f2937' }}>{text}</span>
          </span>
        </div>
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: 4, flexShrink: 0, color: '#ccc' }}>
          <MoreVertical size={16} />
        </span>
      </div>
    </div>
  )
}

/* ── Layout slide indices for the finder animation ── */
const LAYOUT_SLIDE_INDICES = [2, 4, 6, 8, 10, 12, 14, 3, 5]

/* ── Floating layout finder ── */
function LayoutFinder({ onDropCard, themeFolder }) {
  const [currentLayout, setCurrentLayout] = useState(0)
  const currentLayoutRef = useRef(0)
  const [targetCard, setTargetCard] = useState(0)
  const [drops, setDrops] = useState([]) // array of { id, layoutIdx, targetCardIdx }
  const [selectorScale, setSelectorScale] = useState(1)
  const containerRef = useRef(null)
  const dropIdRef = useRef(0)

  // Cycle through layouts rapidly
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentLayout(prev => {
        const next = (prev + 1) % LAYOUT_SLIDE_INDICES.length
        currentLayoutRef.current = next
        return next
      })
    }, 400)
    return () => clearInterval(interval)
  }, [])

  // Move to a card, drop 1-3 layouts, then move to another card
  useEffect(() => {
    let timeout
    let cancelled = false

    let currentCard = -1

    const moveToNext = () => {
      if (cancelled) return
      const leavingCard = currentCard

      // Pick a new card (different from current)
      let card
      do { card = Math.floor(Math.random() * 5) } while (card === currentCard)
      currentCard = card
      setTargetCard(card)

      // Drop layout on the card we just left, after a short delay for the selector to visibly depart
      if (leavingCard >= 0) {
        setTimeout(() => {
          if (cancelled) return
          const id = dropIdRef.current++
          const layoutIdx = currentLayoutRef.current
          setDrops(prev => [...prev, { id, layoutIdx, targetCardIdx: leavingCard }])
          onDropCard?.(leavingCard)
          setTimeout(() => {
            setDrops(prev => prev.filter(d => d.id !== id))
          }, 800)
        }, 300)
      }

      // Hover for a while, then zoom out before moving on
      const hoverTime = 1500 + Math.random() * 2000
      timeout = setTimeout(() => {
        if (cancelled) return
        // Zoom out pulse
        setSelectorScale(0.85)
        setTimeout(() => {
          if (cancelled) return
          setSelectorScale(1)
          moveToNext()
        }, 250)
      }, hoverTime)
    }

    timeout = setTimeout(moveToNext, 800)
    return () => { cancelled = true; clearTimeout(timeout) }
  }, [])

  const currentSlideIdx = LAYOUT_SLIDE_INDICES[currentLayout]

  // Calculate selector position based on target card
  const getCardCenter = (cardIdx) => {
    if (!containerRef.current) return { x: '50%', y: '50%' }
    const cards = containerRef.current.parentElement?.querySelectorAll('[data-accordion-row]')
    const card = cards?.[cardIdx]
    if (!card) return { x: '50%', y: '50%' }
    const containerRect = containerRef.current.getBoundingClientRect()
    const cardRect = card.getBoundingClientRect()
    return {
      x: `${cardRect.left - containerRect.left + cardRect.width / 2}px`,
      y: `${cardRect.top - containerRect.top + cardRect.height / 2}px`,
    }
  }

  const selectorPos = getCardCenter(targetCard)

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 20,
      }}
    >
      {/* Drop animations - behind the selector */}
      {drops.map(drop => {
        const slideIdx = LAYOUT_SLIDE_INDICES[drop.layoutIdx]
        const pos = getCardCenter(drop.targetCardIdx)
        return (
          <div
            key={drop.id}
            style={{
              position: 'absolute',
              left: pos.x,
              top: pos.y,
              transform: 'translate(-50%, -50%) scale(1)',
              width: 96,
              aspectRatio: '16/9',
              borderRadius: 8,
              boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
              zIndex: 21,
              animation: 'layoutDrop 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
            }}
          >
            <img src={`/themes/${themeFolder}/Slide${slideIdx}.jpeg`} alt="" style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 8 }} />
          </div>
        )
      })}

      {/* Floating selector - on top */}
      <div
        style={{
          position: 'absolute',
          left: selectorPos.x,
          top: selectorPos.y,
          transform: `translate(-50%, -50%) scale(${selectorScale})`,
          transition: 'left 0.6s cubic-bezier(0.4, 0, 0.2, 1), top 0.6s cubic-bezier(0.4, 0, 0.2, 1), transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
          width: 144,
          borderRadius: 12,
          overflow: 'hidden',
          boxShadow: '0 8px 32px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.05)',
          padding: 8,
          background: 'white',
          zIndex: 22,
        }}
      >
        <img src={`/themes/${themeFolder}/Slide${currentSlideIdx}.jpeg`} alt="" style={{ width: '100%', height: 'auto', borderRadius: 6, display: 'block' }} />
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes layoutDrop {
          0% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
          60% { opacity: 1; transform: translate(-50%, -50%) scale(0.3); }
          100% { opacity: 0; transform: translate(-50%, -50%) scale(0.2); }
        }
      `}} />
    </div>
  )
}

/* ── Slide Finalizer ── */
function SlideFinalizer({ onSlideFinalized, onComplete }) {
  const [currentIndex, setCurrentIndex] = useState(-1)
  const [position, setPosition] = useState({ x: 0, y: 0, width: 0, height: 0 })
  const [visible, setVisible] = useState(false)
  const totalSlidesRef = useRef(0)

  useEffect(() => {
    let cancelled = false
    let timeout

    const run = async () => {
      // Small initial delay to let accordions expand
      await new Promise(r => { timeout = setTimeout(r, 600) })
      if (cancelled) return

      const thumbs = document.querySelectorAll('[data-slide-thumb]')
      totalSlidesRef.current = thumbs.length
      if (thumbs.length === 0) { onComplete?.(); return }

      for (let i = 0; i < thumbs.length; i++) {
        if (cancelled) return
        const thumb = thumbs[i]
        const rect = thumb.getBoundingClientRect()

        setPosition({ x: rect.left, y: rect.top, width: rect.width, height: rect.height })
        setCurrentIndex(i)
        if (i === 0) {
          // Small delay then show
          await new Promise(r => { timeout = setTimeout(r, 100) })
          if (cancelled) return
          setVisible(true)
        }

        // Randomized pause 1-2s
        const pause = 1000 + Math.random() * 1000
        await new Promise(r => { timeout = setTimeout(r, pause) })
        if (cancelled) return

        // Mark this slide as finalized
        onSlideFinalized?.(i)

        // Small gap before moving to next
        await new Promise(r => { timeout = setTimeout(r, 200) })
        if (cancelled) return
      }

      // Fade out the selector
      setVisible(false)
      await new Promise(r => { timeout = setTimeout(r, 400) })
      if (cancelled) return
      onComplete?.()
    }

    run()
    return () => { cancelled = true; clearTimeout(timeout) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes finalizerGlow {
          0%, 100% { box-shadow: 0 0 12px rgba(51, 85, 245, 0.3), 0 0 0 2px rgba(51, 85, 245, 0.6); }
          50% { box-shadow: 0 0 20px rgba(51, 85, 245, 0.5), 0 0 0 2px rgba(51, 85, 245, 0.8); }
        }
        @keyframes finalizerSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}} />
      <div
        style={{
          position: 'fixed',
          left: position.x,
          top: position.y,
          width: position.width,
          height: position.height,
          zIndex: 50,
          pointerEvents: 'none',
          borderRadius: 6,
          animation: visible ? 'finalizerGlow 1.5s ease-in-out infinite' : 'none',
          transition: 'left 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), top 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.3s ease, height 0.3s ease, opacity 0.4s ease',
          opacity: visible ? 1 : 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Small spinner inside */}
        <div style={{
          width: 32, height: 32, borderRadius: '50%',
          background: 'rgba(255,255,255,0.9)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
        }}>
          <div style={{
            width: 18, height: 18,
            border: '2px solid rgba(51,85,245,0.2)',
            borderTopColor: '#3355F5',
            borderRadius: '50%',
            animation: 'finalizerSpin 0.8s linear infinite',
          }} />
        </div>
      </div>
    </>
  )
}

/* ── Completion Dialog ── */
function CompletionDialog({ onDownload, onBack, sectionCount, slideCount, themeName }) {
  const [visible, setVisible] = useState(false)
  const [checkItems, setCheckItems] = useState([false, false, false, false])

  useEffect(() => {
    // Fade in
    requestAnimationFrame(() => setVisible(true))
    // Stagger check items
    const timers = [
      setTimeout(() => setCheckItems(p => { const n = [...p]; n[0] = true; return n }), 300),
      setTimeout(() => setCheckItems(p => { const n = [...p]; n[1] = true; return n }), 600),
      setTimeout(() => setCheckItems(p => { const n = [...p]; n[2] = true; return n }), 900),
      setTimeout(() => setCheckItems(p => { const n = [...p]; n[3] = true; return n }), 1200),
    ]
    return () => timers.forEach(clearTimeout)
  }, [])

  const items = [
    'Outline structured',
    'Layouts matched',
    'Content optimized',
    'Slides finalized',
  ]

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes completionBackdropIn {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
        @keyframes completionCardIn {
          0% { opacity: 0; transform: scale(0.95) translateY(10px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}} />
      <div style={{
        position: 'fixed', inset: 0, zIndex: 100,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(0,0,0,0.5)',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.3s ease',
      }}>
        <div style={{
          width: 420, maxWidth: '90vw',
          background: '#1a1a2e',
          borderRadius: 20,
          padding: '40px 36px 32px',
          boxShadow: '0 24px 80px rgba(0,0,0,0.4)',
          animation: 'completionCardIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          textAlign: 'center',
        }}>
          {/* Success icon */}
          <div style={{
            width: 56, height: 56, borderRadius: '50%',
            background: 'linear-gradient(135deg, #3355F5, #5B7BFF)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: 20,
            boxShadow: '0 4px 20px rgba(51,85,245,0.4)',
          }}>
            <CheckIcon size={28} color="white" />
          </div>

          <h2 style={{
            fontSize: 22, fontWeight: 700, color: '#ffffff',
            margin: '0 0 6px',
            fontFamily: 'inherit',
          }}>
            Presentation ready
          </h2>
          <p style={{
            fontSize: 14, color: 'rgba(255,255,255,0.5)',
            margin: '0 0 28px',
          }}>
            {sectionCount} sections &middot; {slideCount} slides &middot; {themeName} theme
          </p>

          {/* Check list */}
          <div style={{
            display: 'flex', flexDirection: 'column', gap: 12,
            width: '100%',
            marginBottom: 32,
            padding: '0 8px',
          }}>
            {items.map((item, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                opacity: checkItems[i] ? 1 : 0,
                transform: checkItems[i] ? 'translateX(0)' : 'translateX(-8px)',
                transition: 'opacity 0.3s ease, transform 0.3s ease',
              }}>
                <div style={{
                  width: 20, height: 20, borderRadius: '50%',
                  background: 'rgba(51,85,245,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <CheckIcon size={12} color="#5B7BFF" />
                </div>
                <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.8)' }}>{item}</span>
              </div>
            ))}
          </div>

          {/* Download button */}
          <button
            onClick={onDownload}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              width: '100%', padding: '12px 24px', borderRadius: 10,
              background: '#3355F5', color: 'white', border: 'none',
              fontSize: 15, fontWeight: 600, cursor: 'pointer',
              transition: 'background 0.2s ease',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#2a47d4'}
            onMouseLeave={e => e.currentTarget.style.background = '#3355F5'}
          >
            <Download size={16} />
            Download presentation
          </button>

          {/* Back link */}
          <button
            onClick={onBack}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: 13, color: 'rgba(255,255,255,0.4)',
              marginTop: 16, padding: '4px 8px',
              transition: 'color 0.2s ease',
            }}
            onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.7)'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}
          >
            Back to outline
          </button>
        </div>
      </div>
    </>
  )
}

/* ── Default sections ── */
const DEFAULT_SECTIONS = [
  { id: 1 },
  { id: 2 },
  { id: 3 },
  { id: 4 },
  { id: 5 },
]

/* ── Animated status title with crossfade + slide ── */
function StatusTitle({ text }) {
  const [displayA, setDisplayA] = useState(text)
  const [displayB, setDisplayB] = useState('')
  const [showA, setShowA] = useState(true)
  const prevTextRef = useRef(text)
  const [hasAnimated, setHasAnimated] = useState(false)

  useEffect(() => {
    if (text === prevTextRef.current) return
    prevTextRef.current = text
    setHasAnimated(true)
    if (showA) {
      setDisplayB(text)
      requestAnimationFrame(() => setShowA(false))
    } else {
      setDisplayA(text)
      requestAnimationFrame(() => setShowA(true))
    }
  }, [text]) // eslint-disable-line react-hooks/exhaustive-deps

  const baseStyle = {
    position: 'absolute',
    left: 0,
    top: 0,
    whiteSpace: 'nowrap',
    transition: hasAnimated ? 'opacity 0.4s ease, transform 0.4s ease' : 'none',
  }

  return (
    <span className="font-heading font-bold" style={{ fontSize: '24px', color: '#1f2937', position: 'relative', display: 'inline-block', height: '1.2em' }}>
      <span style={{
        ...baseStyle,
        opacity: showA ? 1 : 0,
        transform: showA ? 'translateY(0)' : 'translateY(-8px)',
      }}>
        {displayA}
      </span>
      <span style={{
        ...baseStyle,
        opacity: showA ? 0 : 1,
        transform: showA ? 'translateY(8px)' : 'translateY(0)',
      }}>
        {displayB}
      </span>
    </span>
  )
}

/* ── Outline content (rendered inside AppLayout so useLayout reads the live context) ── */
function OutlineSectionCard({ section, index, viewMode, themeFolder, finalizingPhase, finalizedSlides, expandAll, expandToggle, onSlideClick, slideStartIndex }) {
  const [expanded, setExpanded] = useState(true)
  const [shownViewMode, setShownViewMode] = useState(viewMode)
  const [contentOpacity, setContentOpacity] = useState(1)
  const [bodyHeight, setBodyHeight] = useState(null) // null = auto
  const [headerHovered, setHeaderHovered] = useState(false)
  const innerRef = useRef(null)

  useEffect(() => {
    if (expandToggle > 0) setExpanded(expandAll)
  }, [expandToggle, expandAll])

  useEffect(() => {
    if (viewMode === shownViewMode) return

    // 1. Fade out
    setContentOpacity(0)

    const t1 = setTimeout(() => {
      // 2. Lock current height, swap content
      const currentH = innerRef.current?.scrollHeight
      if (currentH) setBodyHeight(currentH)
      setShownViewMode(viewMode)

      // 3. After React renders new content, read new height and animate
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const newH = innerRef.current?.scrollHeight
        if (newH) setBodyHeight(newH)
        // 4. Fade in
        setContentOpacity(1)
        // 5. Once animation settles, restore auto so accordion can still flex
        setTimeout(() => setBodyHeight(null), 350)
      }))
    }, 130)

    return () => clearTimeout(t1)
  }, [viewMode])

  return (
    <div
      style={{ position: 'relative' }}
      onMouseEnter={() => setHeaderHovered(true)}
      onMouseLeave={() => setHeaderHovered(false)}
    >
      <button
        style={{
          position: 'absolute',
          left: -32,
          top: 0,
          height: 64,
          width: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: headerHovered ? 1 : 0,
          transition: 'opacity 0.2s ease',
          cursor: 'grab',
          background: 'none',
          border: 'none',
          borderRadius: 6,
          color: '#999',
          padding: 0,
          pointerEvents: headerHovered ? 'auto' : 'none',
        }}
      >
        <GripVertical size={14} />
      </button>
      <div
        style={{
          borderRadius: 6,
          overflow: 'hidden',
          boxShadow: '0px 0px 0px 1px rgba(41, 48, 56, 0.06), 0px 2px 4px rgba(41, 48, 56, 0.03), 0px 6px 12px rgba(41, 48, 56, 0.03)',
          background: '#fff',
        }}
      >
        {/* Header — identical in both views, never fades */}
        <div
          onClick={() => setExpanded(e => !e)}
          style={{ display: 'flex', alignItems: 'center', padding: '0 16px 0 24px', height: 64, cursor: 'pointer' }}
        >
        <div style={{ flex: 1, minWidth: 0 }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a' }}>{section.title}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <button
            onClick={e => e.stopPropagation()}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(27,27,27,0.05)'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
            onMouseDown={e => e.currentTarget.style.background = 'rgba(27,27,27,0.1)'}
            onMouseUp={e => e.currentTarget.style.background = 'rgba(27,27,27,0.05)'}
            style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: '#464646', padding: '0 8px', height: 24, borderRadius: 6 }}
          >
            <Plus size={13} />
            Add slide
          </button>
          <button
            onClick={e => e.stopPropagation()}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(27,27,27,0.05)'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
            onMouseDown={e => e.currentTarget.style.background = 'rgba(27,27,27,0.1)'}
            onMouseUp={e => e.currentTarget.style.background = 'rgba(27,27,27,0.05)'}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: 6, background: 'none', border: 'none', color: '#666', cursor: 'pointer' }}
          >
            <MoreVertical size={16} />
          </button>
          <button
            onClick={e => { e.stopPropagation(); setExpanded(v => !v) }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(27,27,27,0.05)'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
            onMouseDown={e => e.currentTarget.style.background = 'rgba(27,27,27,0.1)'}
            onMouseUp={e => e.currentTarget.style.background = 'rgba(27,27,27,0.05)'}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: 6, background: 'none', border: 'none', cursor: 'pointer' }}
          >
            <ChevronDown size={16} color="#666" style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease' }} />
          </button>
        </div>
      </div>

      {/* Body — expand/collapse, with content fade on viewMode switch */}
      <AnimatePresence initial={false}>
        {(finalizingPhase || expanded) && (
          <motion.div
            key="body"
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ borderTop: '1px solid #DFDFDF' }}>
              {/* Height wrapper: locked to px during viewMode transition, auto otherwise */}
              <div style={{
                height: bodyHeight !== null ? bodyHeight : 'auto',
                overflow: 'hidden',
                transition: bodyHeight !== null ? 'height 0.28s cubic-bezier(0.4, 0, 0.2, 1)' : 'none',
              }}>
              <div ref={innerRef}>
              <div style={{ opacity: contentOpacity, transition: 'opacity 0.12s ease' }}>
                {shownViewMode === 'slides' ? (
                  <div style={{ padding: '16px 24px 20px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                      {section.slides.map((slide, i) => {
                        const globalIdx = (slideStartIndex || 0) + i
                        return (
                          <SlideThumb
                            key={i}
                            title={slide.title}
                            slideIndex={slide.slideIndex}
                            themeFolder={themeFolder}
                            globalIndex={globalIdx}
                            finalized={finalizedSlides ? finalizedSlides.has(globalIdx) : false}
                            onClick={() => onSlideClick?.({ sectionIndex: index, slideIndex: i, globalIndex: globalIdx })}
                          />
                        )
                      })}
                    </div>
                  </div>
                ) : (
                  <div style={{ padding: '16px 24px 20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                    <div>
                      <div style={{ fontSize: 14, color: '#444', marginBottom: 8 }}>Summary</div>
                      <p style={{ fontSize: 14, color: '#737373', lineHeight: 1.6, margin: 0 }}>{section.summary || 'No summary available.'}</p>
                    </div>
                    <div>
                      <div style={{ fontSize: 14, color: '#444', marginBottom: 8 }}>Included slides</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {section.slides.map((slide, si) => (
                          <div key={si} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                            <div style={{ width: 4, height: 4, borderRadius: '50%', background: '#ccc', flexShrink: 0, marginTop: 6 }} />
                            <span style={{ fontSize: 14, color: '#737373', lineHeight: 1.5 }}>{slide.title}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  )
}


function OutlineContent({ outlineComplete, skipToLayoutsRef, onAgentChange, onStatusChange, onStepChange, finalizingPhase, finalizingComplete, finalizedSlides, onSlideFinalized, onFinalizingComplete, onStartFinalizing, started, fanIn = false }) {
  const { selectedTheme, outlineMode, slideSections, setSelectedSlide, setPlanChatOpen } = useDocument()
  const [viewMode, setViewMode] = useState('slides')
  const themeFolder = THEME_FOLDERS[selectedTheme] || 'Minimalist'
  const isLayoutMode = outlineMode === 'layouts'
  const isCompleteMode = outlineMode === 'complete' || outlineMode === 'finalizing' || outlineMode === 'finalizingComplete'
  const [skipToLayouts, setSkipToLayouts] = useState(() => {
    if (isLayoutMode || window.__skipToLayouts) {
      window.__skipToLayouts = false
      return true
    }
    return false
  })
  const [pulse, setPulse] = useState(0)
  const [statusTitle, setStatusTitle] = useState(skipToLayouts ? 'Finding layouts...' : 'Preparing outline...')
  const [layoutPhase, setLayoutPhase] = useState(skipToLayouts || isCompleteMode)
  const [preLayoutPhase, setPreLayoutPhase] = useState(skipToLayouts || isCompleteMode)
  const [layoutDrop, setLayoutDrop] = useState(null)
  const [allCardsLoaded, setAllCardsLoaded] = useState(skipToLayouts || isCompleteMode)
  const usedFirstWordsRef = useRef(new Set())
  const [allExpanded, setAllExpanded] = useState(true)
  const [expandToggle, setExpandToggle] = useState(0) // increment to signal all cards

  // Ghost section scenario state
  const [hintText, setHintText] = useState(null)
  const [ghostVisible, setGhostVisible] = useState(false)
  const [ghostKey, setGhostKey] = useState(0)
  const [scenario] = useState(() => Math.floor(Math.random() * 3))
  const [hiddenCardIndex, setHiddenCardIndex] = useState(null)
  const [removedCardIndex] = useState(() => Math.floor(Math.random() * 3) + 1)

  // Register skip-to-layouts callback
  useEffect(() => {
    if (skipToLayoutsRef) {
      skipToLayoutsRef.current = () => {
        setSkipToLayouts(true)
        setAllCardsLoaded(true)
        setLayoutPhase(true)
        setPreLayoutPhase(true)
        setStatusTitle('Finding layouts...')
        setGhostVisible(false)
        setHintText(null)
        setHiddenCardIndex(null)
      }
    }
  })


  // Mark all cards loaded after last card appears (~5 cards * ~2s each + buffer)
  useEffect(() => {
    if (!started || skipToLayouts) return
    const timer = setTimeout(() => {
      setAllCardsLoaded(true)
      setStatusTitle('Analyzing...')
    }, 5 * 1200 + 500)
    return () => clearTimeout(timer)
  }, [started, skipToLayouts])

  // Scenario-based ghost section animation
  // All scenarios start ~25s in and must complete before layout phase at 45s
  useEffect(() => {
    if (!started || skipToLayouts) return
    const timers = []
    const t = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id) }
    const start = 12000

    if (scenario === 0) {
      // Scenario A: Add section → Remove section
      t(() => setHintText('Adding section...'), start)
      t(() => { setHintText(null); setGhostVisible(true) }, start + 2000)
      t(() => setHintText('Section redundant. Removing...'), start + 6000)
      t(() => { setGhostVisible(false); setHintText(null) }, start + 8000)
    } else if (scenario === 1) {
      // Scenario B: Remove a card → hint → add it back
      t(() => setHintText('Section redundant. Removing...'), start)
      t(() => { setHintText(null); setHiddenCardIndex(removedCardIndex) }, start + 2000)
      t(() => setHintText('Re-evaluating... Adding section back.'), start + 5000)
      t(() => { setHintText(null); setHiddenCardIndex(null) }, start + 7000)
      t(() => setHintText('Section locked in.'), start + 9000)
      t(() => { setHintText(null) }, start + 11000)
    } else {
      // Scenario C: Add section → Add another → Remove one
      t(() => setHintText('Adding section...'), start)
      t(() => { setHintText(null); setGhostVisible(true) }, start + 2000)
      t(() => setHintText('Evaluating additional section...'), start + 4000)
      t(() => { setHintText(null); setGhostKey(k => k + 1) }, start + 6000)
      t(() => setHintText('Too many sections. Consolidating...'), start + 8000)
      t(() => { setGhostVisible(false); setHintText(null) }, start + 10000)
    }

    return () => timers.forEach(clearTimeout)
  }, [started, scenario])

  // Change title over time - two agent phases
  useEffect(() => {
    if (!started || skipToLayouts) return
    const timers = []
    const t = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id) }

    // Structure agent phase (0-30s)
    t(() => { setStatusTitle('Analyzing sections...'); onStatusChange?.('Analyzing sections...') }, 7000)
    t(() => { setStatusTitle('Locking structure...'); onStatusChange?.('Locking structure...') }, 15000)
    t(() => { setStatusTitle('Consolidating sections...'); onStatusChange?.('Consolidating sections...') }, 22000)
    t(() => setPreLayoutPhase(true), 22000)

    // Switch to Layout agent at 30s
    t(() => {
      setStatusTitle('Finding layouts...')
      setLayoutPhase(true)
      onAgentChange?.('Layout agent')
      onStatusChange?.('Scanning slide library...')
      onStepChange?.(3, 'Layout selection')
    }, 30000)

    // Layout agent status changes (30-60s)
    t(() => onStatusChange?.('Matching content to layouts...'), 38000)
    t(() => onStatusChange?.('Optimizing visual hierarchy...'), 45000)
    t(() => onStatusChange?.('Assigning layouts to sections...'), 52000)
    t(() => onStatusChange?.('Finalizing layout selection...'), 57000)

    return () => timers.forEach(clearTimeout)
  }, [started, skipToLayouts])

  // Zoom wave every 5 seconds (starts after all cards loaded, stops when pre-layout phase starts)
  useEffect(() => {
    if (!allCardsLoaded || preLayoutPhase || layoutPhase) return
    const interval = setInterval(() => {
      setPulse(p => p + 1)
    }, 5000)
    return () => clearInterval(interval)
  }, [allCardsLoaded, layoutPhase])

  // Reset transient states when outline completes
  useEffect(() => {
    if (outlineComplete) {
      setGhostVisible(false)
      setHintText(null)
      setHiddenCardIndex(null)
    }
  }, [outlineComplete])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, position: 'relative' }}>
      {/* Scrollable content area */}
      <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
      <div style={{ padding: '32px 40px', width: 848, maxWidth: '100%', margin: '0 auto', paddingBottom: outlineComplete ? 480 : 32 }}>

        {/* Sections header */}
        <motion.div
          initial={fanIn ? { opacity: 0, y: 14 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, ease: [0.4, 0, 0.2, 1], delay: fanIn ? 0 : 0 }}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <h2
            style={{
              fontSize: 20,
              fontWeight: 700,
              color: '#1a1a1a',
              margin: 0,
              fontFamily: "'Garant', serif",
            }}
          >
            Presentation structure
          </h2>
          </div>
          <button
            onClick={outlineComplete ? () => {
              const next = !allExpanded
              setAllExpanded(next)
              setExpandToggle(t => t + 1)
            } : undefined}
            onMouseEnter={outlineComplete ? e => e.currentTarget.style.background = 'rgba(27,27,27,0.05)' : undefined}
            onMouseLeave={outlineComplete ? e => e.currentTarget.style.background = 'none' : undefined}
            onMouseDown={outlineComplete ? e => e.currentTarget.style.background = 'rgba(27,27,27,0.1)' : undefined}
            onMouseUp={outlineComplete ? e => e.currentTarget.style.background = 'rgba(27,27,27,0.05)' : undefined}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              border: 'none', background: 'none',
              borderRadius: 6, padding: '0 8px', height: 24,
              fontSize: 14, fontWeight: 600, color: '#464646',
              cursor: outlineComplete ? 'pointer' : 'default',
            }}
          >
            <ChevronDown
              size={16}
              color="#464646"
              style={{
                transform: (outlineComplete && allExpanded) ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.3s ease',
              }}
            />
            {outlineComplete ? (allExpanded ? 'Collapse all' : 'Expand all') : 'Expand all'}
          </button>
        </motion.div>

        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes card-breathe {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.015); }
          }
          .card-breathe-sync {
            animation: card-breathe 3s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite !important;
          }
          @keyframes adding-pulse {
            0%, 100% { opacity: 0.4; }
            50% { opacity: 1; }
          }
        `}} />

        <UsedFirstWordsContext.Provider value={usedFirstWordsRef}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, position: 'relative' }}>
          {!outlineComplete && layoutPhase && <LayoutFinder themeFolder={themeFolder} onDropCard={(idx) => {
            setLayoutDrop(idx)
            setTimeout(() => setLayoutDrop(null), 600)
          }} />}
          {DEFAULT_SECTIONS.map((section, index) => (
            <motion.div
              key={section.id}
              initial={fanIn ? { opacity: 0, y: 22 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: [0.4, 0, 0.2, 1], delay: fanIn ? 0.05 + index * 0.065 : 0 }}
              style={{
                maxHeight: hiddenCardIndex === index ? 0 : 600,
                marginBottom: hiddenCardIndex === index ? -16 : 0,
                transition: 'max-height 0.4s ease, margin-bottom 0.4s ease',
              }}
            >
            <div style={{ opacity: hiddenCardIndex === index ? 0 : 1, transition: 'opacity 0.3s ease' }}>
            {outlineComplete ? (
              <OutlineSectionCard
                index={index}
                section={slideSections[index] || slideSections[0]}
                viewMode={viewMode}
                themeFolder={themeFolder}
                finalizingPhase={finalizingPhase}
                finalizedSlides={finalizedSlides}
                expandAll={allExpanded}
                expandToggle={expandToggle}
                slideStartIndex={slideSections.slice(0, index).reduce((sum, s) => sum + s.slides.length, 0)}
                onSlideClick={setSelectedSlide}
              />
            ) : (
              <AccordionRow
                index={index}
                isOpen={false}
                pulse={pulse}
                layoutHit={layoutDrop === index}
                layoutMode={layoutPhase}
                allCardsLoaded={allCardsLoaded}
                outlineComplete={false}
                preLayoutPhase={preLayoutPhase}
                skipToLayouts={skipToLayouts}
                themeFolder={themeFolder}
                finalizingPhase={finalizingPhase}
                finalizedSlides={finalizedSlides}
                expandAll={allExpanded}
                expandToggle={expandToggle}
                sectionData={slideSections[index] || slideSections[0]}
                slideStartIndex={slideSections.slice(0, index).reduce((sum, s) => sum + s.slides.length, 0)}
                onSlideClick={setSelectedSlide}
              />
            )}
            </div>
            </motion.div>
          ))}
          {!outlineComplete && ghostVisible && (
            <GhostRow
              key={ghostKey}
              onBeforeRemove={() => {}}
              onDone={() => setGhostVisible(false)}
            />
          )}
          {!outlineComplete && hintText && (
            <div style={{
              textAlign: 'center',
              padding: '12px 0',
              fontSize: 13,
              fontStyle: 'italic',
              color: '#999',
              animation: 'adding-pulse 1.5s ease-in-out infinite',
            }}>
              {hintText}
            </div>
          )}
        </div>
        </UsedFirstWordsContext.Provider>

        {outlineComplete && viewMode === 'summaries' && (
          <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 8 }}>
            <button
              onClick={() => setPlanChatOpen(true)}
              style={{
                padding: '9px 20px',
                borderRadius: 8,
                border: '1.5px solid #e0e0e0',
                background: '#fff',
                fontSize: 13,
                fontWeight: 600,
                color: '#444',
                cursor: 'pointer',
                transition: 'background 0.12s ease, border-color 0.12s ease',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = '#f5f5f5'; e.currentTarget.style.borderColor = '#ccc' }}
              onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = '#e0e0e0' }}
            >
              Edit plan
            </button>
          </div>
        )}
      </div>

      </div>
      {/* Slide finalizer overlay */}
      {finalizingPhase && !finalizingComplete && (
        <SlideFinalizer
          onSlideFinalized={onSlideFinalized}
          onComplete={onFinalizingComplete}
        />
      )}

      {/* Completion dialog */}
      {finalizingComplete && (
        <CompletionDialog
          sectionCount={slideSections.length}
          slideCount={slideSections.reduce((sum, s) => sum + s.slides.length, 0)}
          themeName={themeFolder}
          onDownload={() => { onStepChange?.(5, 'Finalizing') }}
          onBack={() => { onStartFinalizing?.('reset') }}
        />
      )}
    </div>
  )
}

/* ── Progress bar under top divider ── */
function OutlineProgressBar({ onComplete, onProgress, started }) {
  const barRef = useRef(null)

  useEffect(() => {
    if (!started) return
    const bar = barRef.current
    if (!bar) return

    // Build randomised keyframes with uneven timing and progress jumps
    const keyframes = [{ width: '0%', offset: 0 }]
    let pos = 0
    const targetAt80 = 90
    const steps = []

    // Generate random time slices (uneven spacing)
    let tAccum = 0
    while (tAccum < 0.95) {
      // Some steps are long pauses, some are quick bursts
      const dt = 0.03 + Math.random() * 0.15
      tAccum = Math.min(tAccum + dt, 1)
      steps.push(tAccum)
    }
    if (steps[steps.length - 1] < 1) steps.push(1)

    for (let i = 0; i < steps.length; i++) {
      const t = steps[i]
      const baseProgress = t * targetAt80
      // Wide jitter: big surges and near-stalls
      const jitter = (Math.random() - 0.35) * 18
      const next = baseProgress + jitter
      // Sometimes barely move (stall), sometimes jump ahead
      if (Math.random() < 0.2) {
        // Stall - repeat previous position
        pos = pos + Math.random() * 0.5
      } else {
        pos = Math.max(next, pos + 0.3)
      }
      pos = Math.min(pos, targetAt80)
      keyframes.push({ width: `${pos}%`, offset: t * (80 / 90) })
    }
    // Hold at 90% for last 10s
    keyframes.push({ width: '90%', offset: 80 / 90 })
    keyframes.push({ width: '90%', offset: 1 })

    const anim = bar.animate(keyframes, {
      duration: 60000,
      easing: 'linear',
      fill: 'forwards',
    })

    // After 90s, animate final 10% then signal complete
    const finishTimer = setTimeout(() => {
      anim.cancel()
      bar.style.width = '90%'
      const finalAnim = bar.animate(
        [{ width: '90%' }, { width: '100%' }],
        { duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      )
      finalAnim.onfinish = () => {
        bar.style.width = '100%'
        setTimeout(() => onComplete?.(), 400)
      }
    }, 60000)

    // Report progress split into two agent phases (0-30s and 30-60s)
    const PHASE_SPLIT = 30000
    const progressInterval = setInterval(() => {
      if (!anim || anim.playState !== 'running') return
      const elapsed = anim.currentTime || 0
      if (elapsed < PHASE_SPLIT) {
        // Structure agent phase: 0-45s → 0-1
        onProgress?.(Math.min(elapsed / PHASE_SPLIT, 1))
      } else {
        // Layout agent phase: 45-90s → 0-1
        onProgress?.(Math.min((elapsed - PHASE_SPLIT) / (60000 - PHASE_SPLIT), 1))
      }
    }, 500)

    return () => {
      anim.cancel()
      clearTimeout(finishTimer)
      clearInterval(progressInterval)
    }
  }, [started, onComplete])

  return (
    <div style={{
      position: 'relative',
      height: 0,
      overflow: 'hidden',
      flexShrink: 0,
    }}>
      <div
        ref={barRef}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          height: '100%',
          width: '0%',
          background: '#3355F5',
          borderRadius: '0 2px 2px 0',
          overflow: 'hidden',
        }}
      >
        {/* Shimmer - clipped to the blue bar */}
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes progress-shimmer {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(200%); }
          }
        `}} />
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '40%',
          height: '100%',
          background: 'linear-gradient(90deg, transparent, rgba(200, 220, 255, 0.45), transparent)',
          animation: 'progress-shimmer 2s ease-in-out infinite',
        }} />
      </div>
    </div>
  )
}

/* ── StepOutline (Outline Loader) ── */
/* ── Templafy Logo Mark (small) ── */
function TemplafyMark() {
  return (
    <svg width="10" height="20" viewBox="0 0 19.37 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M13.76,21.64c-1.37,1.37-2.23,3.27-2.23,5.37v1.58h7.61v-9.16c-2.1,0-4,.85-5.38,2.22Z" fill="#464646"/>
      <path d="M11.5.21v8.73c0,4.21,3.42,7.62,7.64,7.62V7.83c0-4.21-3.42-7.62-7.64-7.62Z" fill="#464646"/>
      <path d="M5.62,14.34c1.37-1.37,2.23-3.27,2.23-5.37v-1.58H.24v9.16c2.1,0,4-.85,5.38-2.22Z" fill="#464646"/>
      <path d="M7.87,35.77v-8.73c0-4.21-3.42-7.62-7.64-7.62v8.73c0,4.21,3.42,7.62,7.64,7.62Z" fill="#464646"/>
    </svg>
  )
}

/* ── Bar Progress Indicator ── */
function BarProgress({ progress = 0, totalBars = 65 }) {
  const filledBars = Math.round(progress * totalBars)
  return (
    <div style={{ display: 'flex', gap: 1, alignItems: 'center', height: 16, borderRadius: 3, overflow: 'hidden', width: 260 }}>
      {Array.from({ length: totalBars }, (_, i) => (
        <div
          key={i}
          style={{
            width: 3,
            height: 3,
            borderRadius: '50%',
            background: i < filledBars ? '#4A61ED' : '#DFDFDF',
            transition: 'background 0.5s ease',
          }}
        />
      ))}
    </div>
  )
}

/* ── Thinking Spinner (same as chat) ── */
function ThinkingSpinner() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 19.37 36" style={{ width: 11, height: 19, flexShrink: 0, overflow: 'visible', color: '#464646' }}>
      <style dangerouslySetInnerHTML={{ __html: `.ph-so{animation:ph-so 1.5s cubic-bezier(.4,0,.2,1) infinite;transform-origin:9.685px 18px}.ph-sos{animation:ph-so 1.5s cubic-bezier(.6,0,.2,1) infinite;transform-origin:9.685px 18px}.ph-ss{fill:currentColor;animation:ph-sss 1.5s cubic-bezier(.4,0,.2,1) infinite}.ph-sl{fill:currentColor;animation:ph-sls 1.5s cubic-bezier(.4,0,.2,1) infinite}@keyframes ph-so{0%{transform:rotate(0)}75%,100%{transform:rotate(180deg)}}@keyframes ph-sss{0%{transform:rotate(0)}75%,100%{transform:rotate(360deg)}}@keyframes ph-sls{0%{transform:rotate(0)}75%,100%{transform:rotate(180deg)}}` }} />
      <g className="ph-sos"><path className="ph-ss" style={{ transformOrigin: '14.87px 24.81px' }} d="M13.76,21.64c-1.37,1.37-2.23,3.27-2.23,5.37v1.58h7.61v-9.16c-2.1,0-4,.85-5.38,2.22Z"/></g>
      <g className="ph-so"><path className="ph-sl" style={{ transformOrigin: '15.32px 8.29px' }} d="M11.5.21v8.73c0,4.21,3.42,7.62,7.64,7.62V7.83c0-4.21-3.42-7.62-7.64-7.62Z"/></g>
      <g className="ph-sos"><path className="ph-ss" style={{ transformOrigin: '4.5px 11.17px' }} d="M5.62,14.34c1.37-1.37,2.23-3.27,2.23-5.37v-1.58H.24v9.16c2.1,0,4-.85,5.38-2.22Z"/></g>
      <g className="ph-so"><path className="ph-sl" style={{ transformOrigin: '4.05px 27.7px' }} d="M7.87,35.77v-8.73c0-4.21-3.42-7.62-7.64-7.62v8.73c0,4.21,3.42,7.62,7.64,7.62Z"/></g>
    </svg>
  )
}

/* ── Progress Header ── */
function ProgressHeader({ step = 2, totalSteps = 5, title = 'Outline mapping', agentName = 'Outline agent', statusText = '', progress = 0, loading = true, complete = false }) {
  return (
    <div style={{ padding: '24px 40px 0', flexShrink: 0, width: 848, maxWidth: '100%', margin: '0 auto' }}>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes agentPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @keyframes agentShimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}} />

      {loading && (
        <div style={{
          background: '#e5e7eb',
          borderRadius: 12,
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          overflow: 'hidden',
          position: 'relative',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <div style={{
              width: 6, height: 6, borderRadius: '50%',
              background: '#4A61ED',
              animation: 'agentPulse 2s ease-in-out infinite',
              flexShrink: 0,
            }} />
            <span style={{ fontSize: 13, fontWeight: 600, color: '#1f2937', whiteSpace: 'nowrap' }}>
              Step {step}/{totalSteps}
            </span>
            <span style={{ fontSize: 13, color: '#999' }}>·</span>
            <span style={{ fontSize: 13, color: '#666', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {statusText || agentName}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#666' }}>
              {Math.round(progress * 100)}%
            </span>
            <div style={{
              width: 100, height: 3, borderRadius: 2,
              background: 'rgba(0,0,0,0.08)',
              overflow: 'hidden',
            }}>
              <div style={{
                height: '100%',
                width: `${Math.round(progress * 100)}%`,
                background: '#4A61ED',
                borderRadius: 2,
                transition: 'width 1s ease',
                position: 'relative',
                overflow: 'hidden',
              }}>
                <div style={{
                  position: 'absolute', inset: 0,
                  background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
                  animation: 'agentShimmer 2s ease-in-out infinite',
                }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {complete && (
        <div style={{
          background: '#e5e7eb',
          borderRadius: 12,
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="8" fill="#4A61ED" />
              <path d="M5 8L7 10L11 6" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#1f2937' }}>
              Outline ready - review and confirm
            </span>
          </div>
          <span style={{ fontSize: 12, color: '#999' }}>
            Your turn
          </span>
        </div>
      )}
    </div>
  )
}

/* ── Agent Status Dialog ── */
const AGENT_STEPS = [
  {
    name: 'Structure agent:',
    status: 'Working',
    description: 'Refines the outline so it works for the document\'s intended purpose',
    active: true,
  },
  {
    name: 'Layout agent:',
    status: 'Next',
    description: 'Chooses layouts that best will facilitate the message',
    active: false,
  },
  {
    name: 'You:',
    status: 'Soon',
    description: 'Review the plan. Add/delete sections. Switch layouts. You\'re in control.',
    active: false,
    highlight: true,
  },
  {
    name: 'Author agent:',
    status: 'Starts after your review',
    description: 'Writes the perfect text. Finds the perfect images',
    active: false,
  },
  {
    name: 'PowerPoint created',
    status: '',
    description: 'Your presentation is ready to use',
    active: false,
    last: true,
  },
]

function AgentStatusDialog({ onClose }) {
  const timelineRef = useRef(null)
  const [lineStyle, setLineStyle] = useState({ top: 0, bottom: 0 })

  useEffect(() => {
    const el = timelineRef.current
    if (!el) return
    const measure = () => {
      const dots = el.querySelectorAll('[data-timeline-dot]')
      if (dots.length < 2) return
      const first = dots[0]
      const last = dots[dots.length - 1]
      const parentRect = el.getBoundingClientRect()
      const firstCenter = first.getBoundingClientRect().top - parentRect.top + 2.5
      const lastCenter = last.getBoundingClientRect().top - parentRect.top + 2.5
      setLineStyle({ top: firstCenter, height: lastCenter - firstCenter })
    }
    // Measure after animations settle
    const timer = setTimeout(measure, 100)
    return () => clearTimeout(timer)
  }, [])

  return (
    <>
    <style dangerouslySetInnerHTML={{ __html: `
      @keyframes agentStepFadeIn {
        0% { opacity: 0; }
        100% { opacity: 1; }
      }
      @keyframes agentStepZoomIn {
        0% { opacity: 0; transform: scale(0.97); }
        60% { opacity: 1; }
        80% { transform: scale(1.012); }
        100% { opacity: 1; transform: scale(1); }
      }
      @keyframes agentLineReveal {
        0% { clip-path: inset(0 0 100% 0); }
        100% { clip-path: inset(0 0 0% 0); }
      }
      @keyframes agentDotReveal {
        0% { opacity: 0; transform: scale(0); }
        100% { opacity: 1; transform: scale(1); }
      }
    `}} />
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(0,0,0,0.3)',
    }}>
      <div style={{
        width: 768, maxWidth: '90vw',
        background: 'white',
        borderRadius: 20,
        boxShadow: '0 24px 80px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.04)',
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 20px',
          borderBottom: '1px solid #E5E7EB',
        }}>
          <span style={{ fontSize: 14, fontWeight: 500, color: '#323232' }}>Status</span>
          <button
            onClick={onClose}
            style={{
              width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'none', border: 'none', cursor: 'pointer', color: '#999',
              borderRadius: 4,
            }}
          >
            <X size={14} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '28px 32px 36px' }}>
          <h2
            className="font-heading"
            style={{ fontSize: 20, fontWeight: 700, color: '#1a1a1a', margin: '0 0 8px', lineHeight: 1.2 }}
          >
            Agents are working - you're up soon
          </h2>
          <p style={{ fontSize: 14, color: '#666', lineHeight: 1.6, margin: '0 0 28px' }}>
            Templafy's document agents are now at work creating a plan for your final document. Get ready! You'll soon see what the plan is, and can fine-tune it to your exact preference.
          </p>

          {/* Timeline */}
          <div ref={timelineRef} style={{
            background: '#F9F9FE',
            borderRadius: 14,
            padding: '32px 24px',
            position: 'relative',
          }}>
            {/* Vertical line from first to last dot - reveals downward */}
            <div style={{
              position: 'absolute',
              left: 29.5,
              top: lineStyle.top,
              height: lineStyle.height || 0,
              width: 1,
              background: '#424242',
              animation: 'agentLineReveal 0.8s cubic-bezier(0.4, 0, 0.2, 1) forwards',
              animationDelay: '0.1s',
              clipPath: 'inset(0 0 100% 0)',
            }} />

            {AGENT_STEPS.map((step, i) => {
              // Non-highlight steps animate in order, skipping index 2
              // Highlight step animates last
              const dotDelay = 0.1 + i * 0.15
              const lastDotDelay = 0.1 + (AGENT_STEPS.length - 1) * 0.15
              const delay = step.highlight ? lastDotDelay + 0.3 : dotDelay
              return (
              <div key={i} style={{
                display: 'flex', gap: 16, position: 'relative',
              }}>
                {/* Dot */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 12, flexShrink: 0, position: 'relative' }}>
                  <div
                    data-timeline-dot={i}
                    style={{
                      width: 5, height: 5, borderRadius: '50%',
                      background: '#424242',
                      flexShrink: 0,
                      marginTop: 8,
                      zIndex: 1,
                      opacity: 0,
                      transform: 'scale(0)',
                      animation: 'agentDotReveal 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards',
                      animationDelay: `${0.1 + i * 0.15}s`,
                    }}
                  />
                </div>

                {/* Content - animated */}
                <div style={{
                  flex: 1,
                  paddingBottom: step.last ? 0 : 32,
                  opacity: 0,
                  animation: `${step.highlight ? 'agentStepZoomIn' : 'agentStepFadeIn'} ${step.highlight ? '0.9s' : '1.2s'} cubic-bezier(0.4, 0, 0.2, 1) forwards`,
                  animationDelay: `${delay}s`,
                  ...(step.highlight ? {
                    background: 'rgba(74, 97, 237, 0.08)',
                    borderRadius: 10,
                    padding: '10px 14px',
                    marginLeft: -6,
                    marginTop: -10,
                    marginBottom: 24,
                  } : {}),
                }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{
                      fontSize: 15, fontWeight: 700,
                      color: step.highlight ? '#3355F5' : '#1a1a1a',
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                    }}>
                      {step.highlight && (
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
                          <path d="M11.9502 4.279C11.8302 3.908 11.5152 3.644 11.1322 3.589L8.21417 3.165L6.91017 0.524C6.56617 -0.175 5.43317 -0.174 5.09017 0.523L3.78617 3.166L0.86917 3.59C0.48417 3.645 0.17017 3.91 0.0501702 4.28C-0.0698298 4.65 0.0291702 5.049 0.30717 5.32L2.41817 7.378L1.91917 10.283C1.85417 10.666 2.00817 11.046 2.32117 11.274C2.63417 11.503 3.04617 11.534 3.39017 11.353L5.99917 9.981L8.60917 11.353C8.75817 11.431 8.92017 11.47 9.08117 11.47C9.29117 11.47 9.50017 11.404 9.67817 11.274C9.99117 11.045 10.1462 10.666 10.0802 10.283L9.58117 7.378L11.6912 5.32C11.9702 5.049 12.0692 4.65 11.9492 4.28L11.9502 4.279Z" fill="#3355F5"/>
                        </svg>
                      )}
                      {step.name}
                    </span>
                    {step.status && (
                      <span style={{
                        fontSize: 15, fontWeight: 400,
                        color: (step.active || step.highlight) ? '#3355F5' : '#666',
                        display: 'inline-flex', alignItems: 'baseline', gap: 6,
                      }}>
                        {step.active && (
                          <span style={{
                            width: 6, height: 6, borderRadius: '50%',
                            background: '#3355F5',
                            display: 'inline-block',
                            verticalAlign: 'middle',
                            position: 'relative',
                            top: -1,
                          }} />
                        )}
                        {step.status}
                      </span>
                    )}
                  </div>
                  {step.highlight && (
                    <p style={{ fontSize: 13, color: '#666', margin: '2px 0 0', lineHeight: 1.4 }}>
                      {step.description}
                    </p>
                  )}
                </div>
              </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

/* ── Scroll-to-top on mount ── */
function ScrollToTopOnMount({ children, style }) {
  const ref = useRef(null)
  useEffect(() => {
    if (ref.current) ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])
  return <div ref={ref} style={style}>{children}</div>
}

/* ── Chat Side Panel ── */
const SIDE_PANEL_MAX_CHARS = 4000

function ChatSidePanel({ introPhase = 3 }) {
  const {
    chatMessages, setChatMessages, chatPanelState,
    setChatPanelState, questions, answers, setAnswer,
    documentType, resetFlow, setStage, progressInfo,
  } = useDocument()

  const [inputValue, setInputValue] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [isChatProcessing, setIsChatProcessing] = useState(false)
  const chatEndRef = useRef(null)
  const chatInputRef = useRef(null)
  const scrollAreaRef = useRef(null)
  const questionsFormRef = useRef(null)

  const { questionsVisible, fieldHighlights, questionsSplitIndex } = chatPanelState

  // Track agent transitions: when agentName changes, show "Activating..." then the new card
  const [agentHistory, setAgentHistory] = useState([]) // completed agent snapshots
  const [agentTransition, setAgentTransition] = useState(null) // 'activating' | null
  const prevAgentRef = useRef(progressInfo.agentName)
  const transitionTimerRef = useRef(null)

  useEffect(() => {
    const prev = prevAgentRef.current
    const curr = progressInfo.agentName
    if (prev && curr && prev !== curr) {
      // Always snapshot the previous agent as complete
      setAgentHistory(h => [...h, { agentName: prev, complete: true }])
      // Only show the activating transition if the first card is already visible
      if (introPhase >= 3) {
        setAgentTransition('activating')
        clearTimeout(transitionTimerRef.current)
        transitionTimerRef.current = setTimeout(() => setAgentTransition(null), 2000)
      }
    }
    prevAgentRef.current = curr
    return () => clearTimeout(transitionTimerRef.current)
  }, [progressInfo.agentName, introPhase])

  // Auto-scroll: agent cards scroll to top of chat, regular messages scroll to bottom
  const agentSectionRef = useRef(null)

  const scrollAnimRef = useRef(null) // cancel competing animations
  const GAP = 16 // px between card and top of scroll area

  const scrollCardToTop = (cardEl) => {
    const scrollArea = scrollAreaRef.current
    if (!cardEl || !scrollArea) return
    // Cancel any in-progress scroll animation
    if (scrollAnimRef.current) cancelAnimationFrame(scrollAnimRef.current)
    const scrollRect = scrollArea.getBoundingClientRect()
    const cardRect = cardEl.getBoundingClientRect()
    const currentOffset = cardRect.top - scrollRect.top
    const target = scrollArea.scrollTop + currentOffset - GAP
    const start = scrollArea.scrollTop
    const distance = target - start
    if (Math.abs(distance) < 1) return
    const duration = 400
    let startTime = null
    const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      scrollArea.scrollTop = start + distance * ease(progress)
      if (progress < 1) scrollAnimRef.current = requestAnimationFrame(step)
    }
    scrollAnimRef.current = requestAnimationFrame(step)
  }

  const spacerRef = useRef(null)

  // Scroll last user message to top of scroll area on each new message.
  // Uses a spacer (equal to the scroll container's clientHeight) placed after
  // all messages so there is always enough content to scroll any message to top.
  // offsetTop is relative to the scroll area (position:relative) so scrollTop = offsetTop
  // places the message flush at the top of the visible area.
  useEffect(() => {
    const timer = setTimeout(() => {
      const scrollArea = scrollAreaRef.current
      if (!scrollArea) return
      // Keep spacer height in sync with scroll container so any message can reach the top
      if (spacerRef.current) spacerRef.current.style.height = `${scrollArea.clientHeight}px`
      const userMsgs = scrollArea.querySelectorAll('[data-role="user"]')
      const last = userMsgs[userMsgs.length - 1]
      if (last) scrollArea.scrollTop = last.offsetTop
    }, 150)
    return () => clearTimeout(timer)
  }, [chatMessages])

  // Scroll when "Activating" message appears for subsequent agents
  useEffect(() => {
    if (agentTransition !== 'activating') return
    const timer = setTimeout(() => scrollCardToTop(agentSectionRef.current), 50)
    return () => clearTimeout(timer)
  }, [agentTransition])

  // Scroll for initial "Activating" message appearance
  const initialScrollDone = useRef(false)
  useEffect(() => {
    if (introPhase < 2 || initialScrollDone.current) return
    initialScrollDone.current = true
    const timer = setTimeout(() => {
      if (agentSectionRef.current) scrollCardToTop(agentSectionRef.current)
    }, 50)
    return () => clearTimeout(timer)
  }, [introPhase])

  // Scroll the last user message to the top of the viewport.
  // AI responses naturally appear below since the user message is anchored at top.
  const scrollLastUserMsgToTop = () => {
    const scrollArea = scrollAreaRef.current
    if (!scrollArea) return
    const userMsgs = scrollArea.querySelectorAll('[data-role="user"]')
    const last = userMsgs[userMsgs.length - 1]
    if (last) scrollCardToTop(last)
  }

  // When messages change (new user msg or AI response): scroll last user message to top.
  // Skip when agents are running - agent cards own the scroll anchor then.
  useEffect(() => {
    if (progressInfo.loading || progressInfo.complete) return
    const timer = setTimeout(scrollLastUserMsgToTop, 50)
    return () => clearTimeout(timer)
  }, [chatMessages, isChatProcessing])

  // When questions card appears: scroll it to top (card hijacks the scroll anchor).
  useEffect(() => {
    if (!questionsVisible) return
    const timer = setTimeout(() => {
      if (questionsFormRef.current) scrollCardToTop(questionsFormRef.current)
    }, 50)
    return () => clearTimeout(timer)
  }, [questionsVisible])

  // Show completion message after agent cards when agents finish
  const [completionMessage, setCompletionMessage] = useState(null)
  useEffect(() => {
    if (progressInfo.complete && !completionMessage) {
      const timer = setTimeout(() => {
        setCompletionMessage(`The plan is ready.\n\nYou can review what will be covered in each slide and what layouts were matched to the planned content. Now, you can:\n\n• Rename the presentation\n• Add, rename, move, or delete sections\n• Add, rename, move, or delete slides\n• Change a slide's layout or content brief\n\nHit Create Presentation when you're ready.`)
      }, 800)
      return () => clearTimeout(timer)
    }
  }, [progressInfo.complete])


  // When arriving from StepChat, the last message in chatMessages may be an unanswered
  // user message. Detect it once on mount and generate a reply so the conversation
  // continues naturally in the sidebar.
  const pendingHandled = useRef(false)
  useEffect(() => {
    if (pendingHandled.current) return
    const msgs = Array.isArray(chatMessages) ? chatMessages : []
    if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return
    pendingHandled.current = true
    setIsChatProcessing(true)
    setTimeout(() => {
      const docName = documentType || 'presentation'
      const reply = `Got it! Feel free to add any extra details, or hit \u201CPrepare plan\u201D whenever you\u2019re ready.`
      setChatMessages([...msgs, { role: 'assistant', content: reply }])
      setIsChatProcessing(false)
    }, 900)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Local field extraction (simple keyword match)
  const localFieldExtract = (userMsg, formFields, currentAnswers) => {
    const msg = userMsg.toLowerCase()
    const words = msg.split(/\s+/)
    const SCORE_THRESHOLD = 2

    const scored = formFields.map(field => {
      const label = (field.text || field.id || '').toLowerCase()
      const labelWords = label.split(/[\s_\-"'()]+/).filter(w => w.length > 2)
      let score = 0
      for (const lw of labelWords) {
        if (msg.includes(lw)) score += 3
        for (const w of words) {
          if (w.length > 3 && lw.includes(w)) score += 1
          if (w.length > 3 && w.includes(lw)) score += 1
        }
      }
      const idWords = (field.id || '').toLowerCase().split(/[\s_\-]+/).filter(w => w.length > 2)
      for (const iw of idWords) { if (msg.includes(iw)) score += 2 }
      const currentVal = currentAnswers[field.id]
      const isEmpty = !currentVal || (typeof currentVal === 'string' && !currentVal.trim())
      return { field, score, isEmpty }
    })

    const bestMatch = scored
      .filter(s => s.isEmpty && s.score >= SCORE_THRESHOLD)
      .sort((a, b) => b.score - a.score)[0]

    if (bestMatch) {
      return {
        fieldUpdates: [{ fieldId: bestMatch.field.id, value: userMsg }],
        additionalContext: null,
        chatResponse: `Updated "${bestMatch.field.text}" with your input.`,
      }
    }
    return { fieldUpdates: [], additionalContext: null, chatResponse: null }
  }

  const handleSend = async () => {
    const msg = inputValue.trim()
    if (!msg || isChatProcessing) return

    const userMsg = { role: 'user', content: msg }
    const newMessages = [...chatMessages, userMsg]
    setChatMessages(newMessages)
    setInputValue('')
    setIsChatProcessing(true)

    try {
      if (questionsVisible && questions.length > 0) {
        // Extract field values via processChatMessage
        let apiReady = isInitialized()
        if (!apiReady) {
          const apiKey = import.meta.env.VITE_CLAUDE_API_KEY
          if (apiKey) { try { await initGemini(apiKey); apiReady = true } catch { apiReady = false } }
        }

        const formFields = questions.map(q => ({
          id: q.id, text: q.text, type: q.type || 'text', options: q.options || undefined,
        }))

        let result
        if (apiReady) {
          try {
            result = await processChatMessage({
              message: msg,
              documentType: documentType || '',
              formFields,
              currentAnswers: answers,
              additionalContext: answers['additional-context'] || '',
              chatHistory: newMessages.filter(m => m.role === 'user' || m.role === 'assistant').map(m => ({ role: m.role, content: m.content })),
            })
          } catch { result = localFieldExtract(msg, formFields, answers) }
        } else {
          result = localFieldExtract(msg, formFields, answers)
        }

        // Apply field updates
        const updates = result.fieldUpdates
        if (updates && (Array.isArray(updates) ? updates.length > 0 : Object.keys(updates).length > 0)) {
          const now = Date.now()
          const newHighlights = { ...fieldHighlights }
          const fieldUpdates = Array.isArray(updates) ? updates : Object.entries(updates).map(([k, v]) => ({ fieldId: k, value: v }))
          for (const update of fieldUpdates) {
            if (update.fieldId && update.value != null && update.value !== '') {
              setAnswer(update.fieldId, update.value)
              newHighlights[update.fieldId] = now
            }
          }
          setChatPanelState({ fieldHighlights: newHighlights })
        }

        if (result.additionalContext) {
          const existing = answers['additional-context'] || ''
          setAnswer('additional-context', existing ? existing + '\n' + result.additionalContext : result.additionalContext)
        }

        if (result.chatResponse) {
          setChatMessages([...newMessages, { role: 'assistant', content: result.chatResponse }])
        }
      } else {
        // General reply
        const docName = documentType || 'presentation'
        const reply = `Thanks for that context! I've noted it down. Feel free to add more details about the ${docName}.`
        setChatMessages([...newMessages, { role: 'assistant', content: reply }])
      }
    } catch {
      setChatMessages([...newMessages, { role: 'assistant', content: 'Something went wrong. Please try again.' }])
    }

    setIsChatProcessing(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && inputValue.trim()) {
      e.preventDefault()
      handleSend()
    }
  }

  // Split messages into before/after questions
  const msgs = Array.isArray(chatMessages) ? chatMessages : []
  const messagesBefore = questionsSplitIndex !== null ? msgs.slice(0, questionsSplitIndex) : msgs
  const messagesAfter = questionsSplitIndex !== null ? msgs.slice(questionsSplitIndex) : []

  // Phase 0: chat is centered at ~750px. Phase 1+: chat is 400px sidebar on the right.
  const settled = introPhase >= 1
  // Start centered: calc((100% - 750px) / 2). End: pinned right at 400px.
  const chatStartLeft = 'calc((100% - 750px) / 2)'

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        right: 0,
        left: settled ? 'calc(100% - 400px)' : chatStartLeft,
        background: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        transition: 'left 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
        zIndex: 2,
      }}
    >
      {/* Animated border - fades in as chat settles to sidebar */}
      <div
        style={{
          position: 'absolute', left: 0, top: 0, bottom: 0,
          width: 1, background: '#e5e5e5',
          zIndex: 1,
          opacity: settled ? 1 : 0,
          transition: 'opacity 0.4s ease 0.5s',
        }}
      />
      {/* Messages area */}
      <div ref={scrollAreaRef} style={{
        flex: 1, overflowY: 'auto',
        padding: '16px 16px 150px',
        scrollPaddingTop: '16px',
        position: 'relative',
      }}>
        {/* Messages before questions */}
        {messagesBefore.map((msg, i) => (
          <div
            key={`msg-${i}`}
            data-role={msg.role}
            style={{
              display: 'flex',
              justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
              marginBottom: 12,
            }}
          >
            {msg.role === 'user' ? (
              <div style={{
                background: '#f0f0f0', borderRadius: 16,
                padding: '8px 14px', maxWidth: '80%',
                fontSize: 13, color: '#323232', lineHeight: '20px',
              }}>
                {msg.content}
              </div>
            ) : (
              <div style={{ maxWidth: '90%' }}>
                <div style={{ fontSize: 13, lineHeight: '20px', color: '#323232', whiteSpace: 'pre-wrap' }}>
                  {msg.content}
                </div>
              </div>
            )}
          </div>
        ))}

        {/* Inline questions form */}
        {questionsVisible && questions.length > 0 && (
          <div ref={questionsFormRef} style={{ marginTop: 12, marginBottom: 24 }}>
            <InlineQuestionForm fieldHighlights={fieldHighlights} />
          </div>
        )}

        {/* Messages after questions */}
        {messagesAfter.map((msg, i) => (
          <div
            key={`post-q-${i}`}
            data-role={msg.role}
            style={{
              display: 'flex',
              justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
              marginBottom: 12,
            }}
          >
            {msg.role === 'user' ? (
              <div style={{
                background: '#f0f0f0', borderRadius: 16,
                padding: '8px 14px', maxWidth: '80%',
                fontSize: 13, color: '#323232', lineHeight: '20px',
              }}>
                {msg.content}
              </div>
            ) : (
              <div style={{ maxWidth: '90%' }}>
                <div style={{ fontSize: 13, lineHeight: '20px', color: '#323232', whiteSpace: 'pre-wrap' }}>
                  {msg.content}
                </div>
              </div>
            )}
          </div>
        ))}

        {/* Processing indicator */}
        {isChatProcessing && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <ThinkingSpinner />
            <span style={{ fontSize: 13, color: '#999' }}>Thinking</span>
          </div>
        )}

        {/* Agent cards - each completed agent stays, current agent is live */}
        {introPhase >= 2 && (progressInfo.loading || progressInfo.complete) && (
          <div ref={agentSectionRef}>
            {/* Initial "Activating..." for the first agent */}
            {introPhase >= 2 && introPhase < 3 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}
              >
                <LogoAnimationWhite />
                <span style={{ fontSize: 13, color: '#666', fontStyle: 'italic' }}>
                  Activating {progressInfo.agentName || 'agent'}...
                </span>
              </motion.div>
            )}

            {/* Completed agent cards */}
            {agentHistory.map((agent, i) => (
              <div key={`agent-${i}`} style={{ marginBottom: 24 }}>
                <MissionControl
                  step={0}
                  totalSteps={0}
                  stepTitle=""
                  agentName={agent.agentName}
                  statusText="Complete"
                  progress={1}
                  loading={false}
                  complete={true}
                />
              </div>
            ))}

            {/* Activating message for new agent (on agent transition) */}
            <AnimatePresence>
              {agentTransition === 'activating' && (
                <motion.div
                  key="activating-new"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}
                >
                  <LogoAnimationWhite />
                  <span style={{ fontSize: 13, color: '#666', fontStyle: 'italic' }}>
                    Activating {progressInfo.agentName || 'agent'}...
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Current agent card - keyed by agent name so it remounts (and scrolls to top) for each new agent */}
            {introPhase >= 3 && !agentTransition && (
              <ScrollToTopOnMount key={`card-${progressInfo.agentName}`} style={{ marginBottom: 24 }}>
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  style={{ pointerEvents: 'auto' }}
                >
                  <MissionControl
                    step={progressInfo.step}
                    totalSteps={progressInfo.totalSteps}
                    stepTitle={progressInfo.stepTitle}
                    agentName={progressInfo.agentName}
                    statusText={progressInfo.statusText}
                    progress={progressInfo.progress}
                    loading={progressInfo.loading}
                    complete={progressInfo.complete}
                  />
                </motion.div>
              </ScrollToTopOnMount>
            )}
          </div>
        )}

        {/* Completion message - scrolls to top on mount, pushing the last agent card offscreen */}
        {completionMessage && (
          <ScrollToTopOnMount key="completion-message">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              style={{ maxWidth: '90%', marginBottom: 12 }}
            >
              <div style={{ fontSize: 13, lineHeight: '20px', color: '#323232', whiteSpace: 'pre-wrap' }}>
                {completionMessage}
              </div>
            </motion.div>
          </ScrollToTopOnMount>
        )}

        {/* Spacer - sized to scroll container height so any user message can reach the top */}
        <div ref={spacerRef} aria-hidden="true" />
        <div ref={chatEndRef} />
      </div>

      {/* Input area - absolutely positioned so it never affects scroll container height */}
      <div style={{
        position: 'absolute',
        bottom: 0, left: 0, right: 0,
        padding: '32px 16px 16px',
        background: 'linear-gradient(to bottom, transparent, rgba(255,255,255,0.9) 24px, white)',
      }}>
        {false && questionsVisible && (
          <div style={{ textAlign: 'center', marginBottom: 8 }}>
            <button
              onClick={() => setStage(STAGES.OUTLINE)}
              style={{
                padding: '4px 12px', borderRadius: 12,
                border: '1px solid #d4d4d4', background: 'white',
                fontSize: 12, color: '#666', cursor: 'pointer',
              }}
            >
              Skip questions
            </button>
          </div>
        )}
        <div style={{
          border: isFocused ? '2px solid #3355F5' : '1px solid #d4d4d4',
          borderRadius: 14,
          padding: isFocused ? 9 : 10,
          background: 'white',
          boxShadow: '0 0 0 1px rgba(41,48,56,0.02), 0 2px 4px rgba(41,48,56,0.04)',
        }}>
          <textarea
            ref={chatInputRef}
            value={inputValue}
            onChange={(e) => e.target.value.length <= SIDE_PANEL_MAX_CHARS && setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            rows={2}
            disabled={isChatProcessing}
            placeholder='e.g. "The audience is senior execs"'
            style={{
              width: '100%', resize: 'none', outline: 'none', border: 'none',
              fontSize: 13, lineHeight: '18px', color: '#293038',
              background: 'transparent', fontFamily: 'inherit',
              opacity: isChatProcessing ? 0.5 : 1,
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
            <Plus size={14} color="#aaa" style={{ cursor: 'pointer' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 11, color: '#bbb' }}>{inputValue.length} / {SIDE_PANEL_MAX_CHARS}</span>
              {isChatProcessing ? (
                <button style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  width: 28, height: 28, borderRadius: 6,
                  background: '#e8e8e8', border: 'none', cursor: 'pointer',
                }}>
                  <Square size={10} color="#888" fill="#888" />
                </button>
              ) : (
                <button
                  onClick={handleSend}
                  disabled={!inputValue.trim()}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    width: 28, height: 28, borderRadius: 6,
                    background: inputValue.trim() ? '#3355F5' : '#e8e8e8',
                    border: 'none', cursor: inputValue.trim() ? 'pointer' : 'default',
                  }}
                >
                  <ArrowUpIcon size={14} color={inputValue.trim() ? 'white' : '#aaa'} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function StepOutline({ active = true }) {
  const { documentTitle, setStage, resetFlow, outlineMode, setOutlineMode, setProgressInfo, chatMessages, setChatMessages, selectedTheme, setSelectedTheme, planSpeed, setPlanSpeed, stage, startFinalizingRef, autoFinalizeRef } = useDocument()
  const isFinalizing = outlineMode === 'finalizing' || outlineMode === 'finalizingComplete'
  const skipInit = outlineMode === 'complete' || isFinalizing
  const [outlineComplete, setOutlineComplete] = useState(skipInit)
  const skipToLayoutsRef = useRef(null)
  const [outlineProgress, setOutlineProgress] = useState(0)
  const [currentAgent, setCurrentAgent] = useState('Structure agent')
  const [agentStatus, setAgentStatus] = useState('Preparing outline...')
  const [currentStep, setCurrentStep] = useState(isFinalizing ? 5 : skipInit ? 4 : 2)
  const [stepTitle, setStepTitle] = useState(isFinalizing ? 'Finalizing' : skipInit ? 'Review the structure' : 'Structure mapping')

  // Preparation mode: shown when arriving from chat (messages exist) before agents start
  const msgs = Array.isArray(chatMessages) ? chatMessages : []
  const initialHasMessages = useRef(msgs.length > 0)
  const [outlineStarted, setOutlineStarted] = useState(skipInit)
  const preparationMode = false

  const [hoveredMode, setHoveredMode] = useState(null)
  const [themeDrawerOpen, setThemeDrawerOpen] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState(null)

  const handleStepBack = useCallback(() => {
    setConfirmDialog({
      title: outlineComplete ? 'Go back to your request?' : 'Cancel plan generation?',
      message: outlineComplete
        ? 'Your current plan will be discarded and you\'ll go back to the chat.'
        : 'The plan being built will be discarded.',
      onConfirm: () => {
        setConfirmDialog(null)
      },
    })
  }, [outlineComplete, setStage])

  // Sync progress state to context for layout-level progress indicator
  useEffect(() => {
    setProgressInfo({
      step: currentStep,
      totalSteps: 5,
      stepTitle,
      agentName: currentAgent,
      statusText: agentStatus,
      progress: outlineProgress,
      loading: outlineStarted && !outlineComplete,
      complete: outlineComplete,
    })
  }, [currentStep, stepTitle, currentAgent, agentStatus, outlineProgress, outlineComplete, outlineStarted, setProgressInfo])

  // Clear progress info on unmount
  useEffect(() => {
    return () => {
      setProgressInfo({
        step: 1, totalSteps: 5, stepTitle: '', agentName: '',
        statusText: '', progress: 0, loading: false, complete: false,
      })
    }
  }, [setProgressInfo])

  const handleProgressComplete = useCallback(() => {
    setOutlineComplete(true)
    setOutlineMode('complete')
    setCurrentStep(4)
    setStepTitle('Review the structure')
    if (autoFinalizeRef?.current) {
      autoFinalizeRef.current = false
      setTimeout(() => startFinalizingRef?.current?.(), 800)
    }
  }, [setOutlineMode, autoFinalizeRef, startFinalizingRef])

  // Fallback timer in case animation doesn't fire - starts when outline begins (not on mount)
  useEffect(() => {
    if (!outlineStarted) return
    const timer = setTimeout(() => {
      setOutlineComplete(true)
      setOutlineMode('complete')
      if (autoFinalizeRef?.current) {
        autoFinalizeRef.current = false
        setTimeout(() => startFinalizingRef?.current?.(), 800)
      }
    }, 62000)
    return () => clearTimeout(timer)
  }, [outlineStarted, setOutlineMode, autoFinalizeRef, startFinalizingRef])

  const [finalizingPhase, setFinalizingPhase] = useState(isFinalizing)
  const [finalizingComplete, setFinalizingComplete] = useState(outlineMode === 'finalizingComplete')
  const [finalizedSlides, setFinalizedSlides] = useState(() => new Set())

  const handleStartFinalizing = useCallback((mode) => {
    if (mode === 'reset') {
      setFinalizingPhase(false)
      setFinalizingComplete(false)
      setFinalizedSlides(new Set())
      return
    }
    setFinalizingPhase(true)
    setFinalizingComplete(false)
    setFinalizedSlides(new Set())
    setCurrentStep(5)
    setStepTitle('Finalizing')
  }, [])

  // Register callback so FloatingChatCard can trigger finalization
  useEffect(() => {
    if (startFinalizingRef) startFinalizingRef.current = handleStartFinalizing
  }, [handleStartFinalizing, startFinalizingRef])

  const handleSlideFinalized = useCallback((idx) => {
    setFinalizedSlides(prev => {
      const next = new Set(prev)
      next.add(idx)
      return next
    })
  }, [])

  const handleFinalizingComplete = useCallback(() => {
    setFinalizingComplete(true)
  }, [])

  const [statusDismissed, setStatusDismissed] = useState(false)

  // Intro animation phases: 0 = chat centered, 1 = chat at sidebar, 2 = activating message, 3 = agent card
  const [introPhase, setIntroPhase] = useState(skipInit ? 3 : (initialHasMessages.current ? 1 : 0))

  const [fanIn, setFanIn] = useState(skipInit)

  // Start everything when active (stage becomes OUTLINE)
  useEffect(() => {
    if (!active) return
    setOutlineStarted(true)
    setIntroPhase(3) // skip intro animation - we came from the chat flow
    setFanIn(true)
  }, [active])

  // Reset any stale outlineMode context value on a genuine fresh mount.
  // Skip when navigating via QuickNavMenu (which sets a non-loading mode before remount).
  useEffect(() => {
    if (!skipInit) setOutlineMode('loading')
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Agent milestone chat messages ─────────────────────────────────────────
  // Track which milestones have already been posted so re-renders don't duplicate
  const milestonesPosted = useRef(new Set())

  const postAgentMessage = useCallback((key, content) => {
    if (milestonesPosted.current.has(key)) return
    milestonesPosted.current.add(key)
    setChatMessages(prev => [
      ...prev,
      { id: `agent-${key}-${Date.now()}`, role: 'assistant', content },
    ])
  }, [setChatMessages])

  // Structure agent starts - guard against posting during hidden pre-mount (CHAT stage)
  useEffect(() => {
    if (!outlineStarted || outlineComplete || stage === STAGES.CHAT) return
    postAgentMessage(
      'structure-start',
      'Building your presentation structure - analyzing your requirements and organizing content into sections.',
    )
  }, [outlineStarted, stage]) // eslint-disable-line react-hooks/exhaustive-deps

  // Layout agent takes over
  useEffect(() => {
    if (currentAgent !== 'Layout agent' || stage === STAGES.CHAT) return
    postAgentMessage(
      'layout-start',
      'Sections are set. Now scanning the slide library to match the best layouts to each section.',
    )
  }, [currentAgent, stage]) // eslint-disable-line react-hooks/exhaustive-deps

  // Plan complete
  useEffect(() => {
    if (!outlineComplete || stage === STAGES.CHAT) return
    postAgentMessage(
      'plan-complete',
      'Your plan is ready. Review the sections and layouts above - you can add slides, reorder sections, or adjust the focus of any slide.',
    )
  }, [outlineComplete, stage]) // eslint-disable-line react-hooks/exhaustive-deps

  // "Prepare plan" clicked - run agent intro animation then start agents
  const handlePreparePlan = () => {
    setOutlineStarted(true)
    setIntroPhase(2) // Show "Activating agent..."
    const timer = setTimeout(() => setIntroPhase(3), 2000) // Show card after 2s
    return () => clearTimeout(timer)
  }

  return (
    <>
    <AppLayout
      topBarTitle={
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            onClick={handleStepBack}
            style={{
              display: 'none', alignItems: 'center', justifyContent: 'center',
              width: 28, height: 28, border: 'none', background: 'none',
              cursor: 'pointer', color: '#888', borderRadius: 6, flexShrink: 0,
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#f0f0f0'; e.currentTarget.style.color = '#333' }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#888' }}
          >
            <ChevronLeftIcon size={16} />
          </button>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#1f2937' }}>
            Step {outlineComplete ? 3 : 2}/3 <span style={{ color: '#999', margin: '0 4px' }}>&middot;</span>
            <span style={{ fontWeight: 400, color: '#666' }}>{outlineComplete ? 'Review the structure' : 'Build plan'}</span>
          </span>
        </div>
      }
      topBarCenter={
        !outlineStarted ? (
          <ModeThemeRow
            mode={planSpeed}
            setMode={setPlanSpeed}
            selectedTheme={selectedTheme}
            onThemeClick={() => setThemeDrawerOpen(true)}
            pillLayoutId="mode-pill-outline"
          />
        ) : null
      }
      topBarRight={
        <button
            onClick={() => setConfirmDialog({
              title: 'Quit?',
              message: 'Your current plan and any progress will be cleared.',
              onConfirm: () => { setConfirmDialog(null); resetFlow() },
            })}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '6px 12px', border: 'none', background: 'none',
              cursor: 'pointer', fontSize: 14, fontWeight: 700, color: '#666', borderRadius: 6,
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#333'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#666'}
          >
            <Sparkles size={16} />
            Start new
          </button>
      }
      bottomBar={
        outlineComplete && (
          <button
            onClick={() => setStage(STAGES.CREATING)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '10px 20px', border: 'none', borderRadius: 10,
              background: '#4F46E5', color: '#fff',
              fontSize: 14, fontWeight: 700, cursor: 'pointer',
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#4338CA'}
            onMouseLeave={(e) => e.currentTarget.style.background = '#4F46E5'}
          >
            <Sparkles size={15} />
            Create presentation
          </button>
        )
      }
    >
      {outlineStarted && !outlineComplete && <OutlineProgressBar onComplete={handleProgressComplete} onProgress={setOutlineProgress} started={outlineStarted && introPhase >= 3} />}
      <div style={{ flex: 1, minHeight: 0, position: 'relative', overflow: 'hidden' }}>
        {/* Left content area - preparation UI or outline */}
        <div
          style={{
            position: 'absolute', top: 0, bottom: 0, left: 0, right: 0,
            display: 'flex', flexDirection: 'column',
            opacity: introPhase >= 1 ? 1 : 0,
            transition: 'opacity 0.5s ease',
          }}
        >
          {preparationMode ? (
            /* Preparation UI shown before agents start */
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', padding: '20px 28px' }}>
              {/* Top bar: speed tabs + theme */}
              <div style={{ display: 'flex', gap: 8, alignItems: 'start', flexShrink: 0 }}>
                {/* Speed selector */}
                <div className="flex flex-col items-center" style={{ width: 340, flexShrink: 0 }}>
                  <motion.div
                    className="flex items-center"
                    whileHover={{ scale: 1.025 }}
                    transition={{ scale: { type: 'spring', stiffness: 400, damping: 15, mass: 0.6 } }}
                    style={{ height: 40, padding: 4, width: '100%', borderRadius: 12, background: '#e5e7eb', overflow: 'visible' }}
                  >
                    {MODES.map((m) => (
                      <button
                        key={m}
                        onClick={() => setPlanSpeed(m)}
                        onMouseEnter={() => setHoveredMode(m)}
                        onMouseLeave={() => setHoveredMode(null)}
                        style={{
                          position: 'relative', height: 32, padding: '0 20px',
                          flex: 1, borderRadius: 8, fontSize: 14, fontWeight: 500,
                          color: planSpeed === m ? 'white' : '#737373',
                          background: 'transparent', border: 'none', cursor: 'pointer',
                          zIndex: 1, transition: 'color 0.15s ease',
                        }}
                      >
                        {planSpeed === m && (
                          <motion.div
                            layoutId="prep-mode-pill"
                            style={{ position: 'absolute', inset: 0, borderRadius: 8, background: '#1f2937', zIndex: -1 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 25, mass: 0.8 }}
                          />
                        )}
                        <AnimatePresence>
                          {hoveredMode === m && (
                            <span style={{ position: 'absolute', top: '100%', left: 0, right: 0, display: 'flex', justifyContent: 'center', marginTop: 10, pointerEvents: 'none' }}>
                              <motion.span
                                initial={{ opacity: 0, y: -8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8, transition: { duration: 0.1 } }}
                                transition={{ type: 'spring', stiffness: 400, damping: 20, mass: 0.6 }}
                                style={{ fontSize: 12, color: '#1f2937', whiteSpace: 'nowrap' }}
                              >
                                {MODE_TOOLTIPS[m]}
                              </motion.span>
                            </span>
                          )}
                        </AnimatePresence>
                        {m}
                      </button>
                    ))}
                  </motion.div>
                </div>

                {/* Theme indicator */}
                <div className="flex flex-col" style={{ width: 340, flexShrink: 0, marginLeft: 'auto' }}>
                  <motion.div
                    className="flex items-center"
                    whileHover={{ scale: 1.025 }}
                    onClick={() => setThemeDrawerOpen(true)}
                    transition={{ scale: { type: 'spring', stiffness: 400, damping: 15, mass: 0.6 } }}
                    style={{
                      position: 'relative', height: 40, padding: '4px 12px',
                      borderRadius: 12, background: '#e5e7eb',
                      cursor: 'pointer', justifyContent: 'space-between', width: '100%',
                    }}
                  >
                    <span style={{ fontSize: 14, color: '#737373', whiteSpace: 'nowrap' }}>Theme:</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
                      {(() => {
                        const themeData = THEMES.find(t => t.id === selectedTheme)
                        return (
                          <>
                            <strong style={{ fontSize: 14, color: '#737373', whiteSpace: 'nowrap' }}>{themeData?.name || 'Minimalist'}</strong>
                            <img
                              src={`/themes/${themeData?.folder || 'Minimalist'}/Slide1.jpeg`}
                              alt={themeData?.name || 'Minimalist'}
                              style={{ width: 36, height: 20, borderRadius: 4, border: '1px solid #d1d5db', objectFit: 'cover', flexShrink: 0 }}
                            />
                          </>
                        )
                      })()}
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Center: instruction + button */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, textAlign: 'center' }}>
                <p style={{ fontSize: 15, color: '#555', maxWidth: 380, lineHeight: '1.55', margin: 0 }}>
                  Press &ldquo;Prepare plan&rdquo; when you feel the agent has enough information to create the presentation
                </p>
                <button
                  onClick={handlePreparePlan}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '8px 20px', borderRadius: 8,
                    background: '#3355F5', color: 'white', border: 'none',
                    fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                  }}
                >
                  <Sparkles size={14} />
                  Prepare plan
                </button>
              </div>

            </div>
          ) : (
            <OutlineContent
              outlineComplete={outlineComplete}
              skipToLayoutsRef={skipToLayoutsRef}
              onAgentChange={setCurrentAgent}
              onStatusChange={setAgentStatus}
              onStepChange={(s, t) => { setCurrentStep(s); setStepTitle(t) }}
              finalizingPhase={finalizingPhase}
              finalizingComplete={finalizingComplete}
              finalizedSlides={finalizedSlides}
              onSlideFinalized={handleSlideFinalized}
              onFinalizingComplete={handleFinalizingComplete}
              onStartFinalizing={handleStartFinalizing}
              started={outlineStarted && introPhase >= 3}
              fanIn={fanIn}
            />
          )
          }
        </div>
        {/* Chat - starts full width, slides right and shrinks to 400px sidebar */}
      </div>
    </AppLayout>
    <AnimatePresence>
      {themeDrawerOpen && (
        <ThemeDrawer
          key="theme-drawer"
          selectedTheme={selectedTheme}
          onSelect={setSelectedTheme}
          onClose={() => setThemeDrawerOpen(false)}
        />
      )}
    </AnimatePresence>
    {confirmDialog && (
      <ConfirmDialog
        title={confirmDialog.title}
        message={confirmDialog.message}
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog(null)}
      />
    )}
    </>
  )
}

export default StepOutline
