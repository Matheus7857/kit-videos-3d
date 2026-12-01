import {readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
const K = process.cwd();
const {esquemaVideo} = await import(path.join(K, 'src/esquema.ts'));
const {resolverVoz, hashDaCena, textoParaVoz} = await import(path.join(K, 'scripts/lib/vozConfig.ts'));
const {VOZ} = await import(path.join(K, 'src/config.ts'));
const slug = process.argv[2];
const dir = path.join(K, 'videos', slug);
const video = esquemaVideo.parse(JSON.parse(readFileSync(path.join(dir, 'video.json'), 'utf8')));
const voz = resolverVoz(video);
const al = JSON.parse(readFileSync(path.join(dir, 'audio/_alinhamento.json'), 'utf8'));
const cenas = video.cenas.map((c: any) => {
  const a = al.find((x: any) => x.id === c.id);
  const ultima = a.palavras[a.palavras.length - 1].fim;
  return {id: c.id, arquivo: a.arquivo, provedor: voz.provedor, voz: voz.vozId, hash: hashDaCena(textoParaVoz(c, voz), voz), texto: c.narracao.trim(),
    duracao: Math.min(a.duracaoArquivo, ultima + VOZ.margemFinal), duracaoArquivo: a.duracaoArquivo, palavras: a.palavras};
});
writeFileSync(path.join(dir, 'audio/narracao.json'), JSON.stringify({versao: 1, atualizadoEm: new Date().toISOString(), cenas}, null, 1));
console.log('narracao.json:', cenas.length, 'cenas, provedor', voz.provedor, 'margem', VOZ.margemFinal);
