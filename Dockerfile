# ===================================================================
#  Landing Page — Kim Kataguiri
#  Site estático servido por nginx (Alpine, imagem enxuta)
# ===================================================================
FROM nginx:1.27-alpine

# Usa a nossa config no lugar da default
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copia os arquivos do site
COPY site/ /usr/share/nginx/html/

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q --spider http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
