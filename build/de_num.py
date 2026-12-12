U=['','eins','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf','dreizehn','vierzehn','fünfzehn','sechzehn','siebzehn','achtzehn','neunzehn']
T=['','','zwanzig','dreißig','vierzig','fünfzig','sechzig','siebzig','achtzig','neunzig']
def de(n):
    if n<20: return U[n]
    t,u=divmod(n,10)
    return T[t] if u==0 else ('ein' if u==1 else U[u])+'und'+T[t]
