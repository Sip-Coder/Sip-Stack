// The coolers and locked cases both reflect the ceiling grid used by the floor.
export function glazing(T){
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`
      varying vec3 world;
      varying vec3 axis;
      varying vec2 pane;
      void main(){
        mat4 m=modelMatrix*instanceMatrix;
        world=(m*vec4(position,1.)).xyz;
        axis=normalize(mat3(m)*normal);
        pane=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`
      varying vec3 world;
      varying vec3 axis;
      varying vec2 pane;
      void main(){
        vec3 ray=reflect(normalize(world-cameraPosition),axis);
        vec2 ceiling=world.xz+ray.xz*(5.69-world.y)/max(.02,ray.y);
        vec2 light=vec2(2.5,0.)+5.*clamp(floor((ceiling+vec2(0.,2.5))/5.),vec2(-3.,-2.),vec2(2.));
        float r=length(max(abs(light-ceiling)-vec2(.27,.52),0.));
        float glint=.37*(1.-smoothstep(.0,.12,r))+.13*(1.-smoothstep(.0,.65,r));
        float edge=min(min(pane.x,pane.y),min(1.-pane.x,1.-pane.y));
        float incidence=clamp(abs(dot(ray,axis)),0.,1.);
        float streak=abs(dot(ray,vec3(1.,-.38,.17)));
        float band=.065*(1.-smoothstep(.02,.15,abs(streak-.39)));
        float sheen=.072+band+.24*pow(1.-incidence,3.)+.18*(1.-smoothstep(.0,.016,edge));
        gl_FragColor=vec4(mix(vec3(.57,.78,.85),vec3(1.),glint*2.),sheen+glint);
        #include <colorspace_fragment>
      }`
  });
}
