# ===================================================================
#  Landing Page PARTICIPE — Kim Kataguiri
#  Site 100% estático servido por nginx (Alpine, imagem enxuta)
# ===================================================================
FROM nginx:1.27-alpine

# Remove a config default do nginx e usa a nossa
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copia os arquivos do site para o diretório servido pelo nginx
COPY site/ /usr/share/nginx/html/

# nginx escuta na 80 dentro do container
EXPOSE 80

# Healthcheck simples
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q --spider http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
