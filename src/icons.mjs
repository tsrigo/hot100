import {
  Hash, MoveHorizontal, PanelsTopLeft, Text, Brackets, Grid3X3, Link2, Network, Waypoints, Undo2, ScanSearch, Layers3, ListTree, Workflow, ChartNoAxesCombined, Table2, WandSparkles,
  Shuffle, Sun, Moon, Keyboard, Star, NotebookPen, Check, ChevronRight, ChevronDown, ChevronLeft, ArrowRight, ArrowLeft, Search, Copy, CircleCheck, Play, RotateCcw, Maximize2, Minimize2, Clapperboard, BookOpen, Blocks, X, Lightbulb, Timer, Database, PencilLine, ExternalLink, Download, ListFilter, ArrowUpRight, BookOpenText, PanelLeftClose, PanelLeftOpen, Clock3, ChartPie, ListChecks, Info, CirclePlay, CodeXml, SquarePen, CircleAlert, Bookmark, ListVideo, StepForward, FileText, ChevronUp, List, Expand, Shrink, SkipBack, SkipForward, MonitorPlay, MousePointer2, Box, Pause, Volume2, VolumeX, Fullscreen
} from 'lucide'

const icons={Shuffle,Sun,Moon,Keyboard,Star,NotebookPen,Check,ChevronRight,ChevronDown,ChevronLeft,ArrowRight,ArrowLeft,Search,Copy,CircleCheck,Play,RotateCcw,Maximize2,Minimize2,Clapperboard,BookOpen,Blocks,X,Lightbulb,Timer,Database,PencilLine,ExternalLink,Download,ListFilter,ArrowUpRight,BookOpenText,PanelLeftClose,PanelLeftOpen,Clock3,ChartPie,ListChecks,Info,CirclePlay,CodeXml,SquarePen,CircleAlert,Bookmark,ListVideo,StepForward,FileText,ChevronUp,List,Expand,Shrink,SkipBack,SkipForward,MonitorPlay,MousePointer2,Box,Layers3,Pause,Volume2,VolumeX,Fullscreen}
const groupIcons=[Hash,MoveHorizontal,PanelsTopLeft,Text,Brackets,Grid3X3,Link2,Network,Waypoints,Undo2,ScanSearch,Layers3,ListTree,Workflow,ChartNoAxesCombined,Table2,WandSparkles]

export function ico(name,size=18,cls=''){
  const path=typeof name==='number'?groupIcons[name]:icons[name]
  return '<svg aria-hidden="true" class="icon '+cls+'" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+path.map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+' />').join('')+'</svg>'
}
export const logo=`<svg width="36" height="36" viewBox="0 0 38 38" fill="none" aria-hidden="true">
 <defs><linearGradient id="top" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#719AFF"/><stop offset="1" stop-color="#315BF2"/></linearGradient></defs>
 <path d="M3 23.2 18.8 15 35 23.2q2 1.2 0 2.8L20.6 34q-1.7 1-3.3 0L3 26q-2-1.5 0-2.8" fill="#2449C9"/>
 <path d="m3 17 14.4-7.8q1.6-.9 3.2 0L35 17q2 1.3 0 2.6l-14.4 8q-1.6 1-3.2 0L3 19.6q-2-1.3 0-2.6" fill="#5480FF" stroke="var(--paper)" stroke-width="1.8"/>
 <path d="m3 10.5 14.4-8q1.6-.9 3.2 0l14.4 8q2 1.3 0 2.7l-14.4 8q-1.6 1-3.2 0L3 13.2q-2-1.4 0-2.7" fill="url(#top)" stroke="var(--paper)" stroke-width="1.8"/>
 <path d="m11 12 5 2.7m2.2-5.9 5.4 3" stroke="white" stroke-width="2.6" stroke-linecap="round"/>
</svg>`
export const python=`<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true"><path fill="#3875A8" d="M12 1c-4.9 0-5.4 1.6-5.4 3v2.1H12v1H4.4C2 7.1 1 9.4 1 12c0 2.9 1.2 4.9 3.6 4.9H6v-2.4a3.2 3.2 0 0 1 3.2-3.1h5.5c1.8 0 2.8-1.2 2.8-2.8V4C17.5 2 15.8 1 12 1Z"/><path fill="#F5BF36" d="M12 23c4.9 0 5.4-1.6 5.4-3v-2.1H12v-1h7.6C22 16.9 23 14.6 23 12c0-2.9-1.2-4.9-3.6-4.9H18v2.4a3.2 3.2 0 0 1-3.2 3.1H9.3c-1.8 0-2.8 1.2-2.8 2.8V20c0 2 1.7 3 5.5 3Z"/><circle fill="white" cx="9.4" cy="4" r="1"/><circle fill="white" cx="14.6" cy="20" r="1"/></svg>`
