/** @type {import('tailwindcss').Config} */
export default {content:['./index.html','./src/**/*.{js,jsx}'],theme:{extend:{
 fontFamily:{display:['"Plus Jakarta Sans"','sans-serif'],sans:['Inter','sans-serif'],mono:['"JetBrains Mono"','monospace']},
 colors:{brand:{50:'#ECFDF5',100:'#D1FAE5',500:'#0D9488',600:'#0D9488',700:'#0F766E'},sage:'#059669',amber2:'#D97706',crimson:'#DC2626',canvas:'#F8FAFC',kitchen:{bg:'#0B1120',card:'#1E293B'}}
}},plugins:[]};
