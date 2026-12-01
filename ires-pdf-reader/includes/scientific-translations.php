<?php
if(!defined('ABSPATH'))exit;
/** Read-only adapter to IRES Produzione Scientifica English page translations. */
final class IRES_PDF_Scientific_Translations {
 static function routes(){
  register_rest_route('ires-pdf-reader/v1','/scientific-publication',[
   'methods'=>'GET','callback'=>[__CLASS__,'resolve'],'permission_callback'=>'__return_true',
   'args'=>['publication_id'=>['default'=>0,'type'=>'integer'],'pdf_url'=>['required'=>true,'type'=>'string']]
  ]);
  register_rest_route('ires-pdf-reader/v1','/scientific-translation',[
   'methods'=>'GET','callback'=>[__CLASS__,'read'],'permission_callback'=>'__return_true',
   'args'=>['publication_id'=>['required'=>true,'type'=>'integer'],'page'=>['required'=>true,'type'=>'integer'],'language'=>['default'=>'en','type'=>'string'],'pdf_url'=>['type'=>'string']]
  ]);
  register_rest_route('ires-pdf-reader/v1','/scientific-availability',[
   'methods'=>'GET','callback'=>[__CLASS__,'availability'],'permission_callback'=>'__return_true',
   'args'=>['publication_id'=>['required'=>true,'type'=>'integer'],'pdf_url'=>['required'=>true,'type'=>'string']]
  ]);
 }
 /** URL fragments identify a page, never a different PDF; queries remain significant. */
 static function pdf_identity($url){
  $url=IRES_PDF_Reader::valid_pdf($url);
  if(!$url)return '';
  $parts=wp_parse_url($url);
  return strtolower($parts['scheme']).'://'.strtolower($parts['host']).
   (isset($parts['port'])?':'.$parts['port']:'').($parts['path']??'/').
   (isset($parts['query'])?'?'.$parts['query']:'');
 }
 static function publication_pdf($id){
  if(!$id||get_post_type($id)!=='pubblicazione'||get_post_status($id)!=='publish')return [];
  if(function_exists('ires_ps_ft_pdf_data'))return (array)ires_ps_ft_pdf_data($id);
  // The saved scientific pages always refer to pdf_principale, even when the
  // Reader can also open other attachments belonging to the same publication.
  $value=get_post_meta($id,'pdf_principale',true);
  $attachment=is_numeric($value)?absint($value):(is_array($value)?absint($value['ID']??($value['id']??0)):0);
  $url=IRES_PDF_Reader::extract_pdf($value);
  if(!$attachment&&$url)$attachment=attachment_url_to_postid($url);
  $path=$attachment?get_attached_file($attachment):'';
  if(!$url||!$path||!is_readable($path))return [];
  return ['id'=>$attachment,'url'=>$url,'hash'=>hash_file('sha256',$path)];
 }
 static function matches_pdf($id,$url){
  $requested=self::pdf_identity($url);
  $pdf=self::publication_pdf($id);
  return $requested&&isset($pdf['url'])&&hash_equals(self::pdf_identity($pdf['url']),$requested)?$pdf:[];
 }
 static function resolve($request){
  global $wpdb;
  $url=self::pdf_identity((string)$request['pdf_url']);
  if(!$url)return new WP_Error('ires_pdf_scientific_url','PDF non valido',['status'=>400]);
  $id=absint($request['publication_id']);
  if(!$id){
   // Recover old dedicated links through an exact attachment/meta lookup, never
   // by title or a scan/hash of every PDF in the catalogue. Ambiguity fails closed.
   $attachment=attachment_url_to_postid($url);
   $values=[$url];if($attachment)$values[]=(string)$attachment;
   $placeholders=implode(',',array_fill(0,count($values),'%s'));
   $ids=(array)$wpdb->get_col($wpdb->prepare("SELECT DISTINCT p.ID FROM {$wpdb->posts} p INNER JOIN {$wpdb->postmeta} m ON p.ID=m.post_id WHERE p.post_type='pubblicazione' AND p.post_status='publish' AND m.meta_key='pdf_principale' AND m.meta_value IN ($placeholders) LIMIT 2",$values));
   if(count($ids)!==1)return new WP_Error('ires_pdf_scientific_unbound','Nessuna pubblicazione univoca per questo PDF',['status'=>404]);
   $id=absint($ids[0]);
  }
  $pdf=self::matches_pdf($id,$url);
  if(!$pdf||empty($pdf['hash'])||!preg_match('/^[a-f0-9]{64}$/i',(string)$pdf['hash']))
   return new WP_Error('ires_pdf_scientific_mismatch','Il PDF non corrisponde alla pubblicazione',['status'=>409]);
  return rest_ensure_response(['publication_id'=>$id,'pdf_url'=>$pdf['url'],'pdf_hash'=>strtolower($pdf['hash'])]);
 }

 /** A lightweight, read-only manifest of stored English and verified OCR pages. */
 static function availability($request){
  global $wpdb;
  $id=absint($request['publication_id']??0);
  if(!$id||get_post_type($id)!=='pubblicazione'||get_post_status($id)!=='publish')
   return new WP_Error('ires_pdf_availability_not_public','Pubblicazione non pubblica',['status'=>404]);
  $url=(string)($request['pdf_url']??'');
  $pdf=self::matches_pdf($id,$url);
  if(!$url||!$pdf||empty($pdf['hash'])||!preg_match('/^[a-f0-9]{64}$/i',(string)$pdf['hash']))
   return new WP_Error('ires_pdf_availability_mismatch','PDF non corrispondente alla pubblicazione',['status'=>409]);
  $hash=strtolower((string)$pdf['hash']);
  $table=$wpdb->prefix.'ires_ps_translated_pages';
  if($wpdb->get_var($wpdb->prepare('SHOW TABLES LIKE %s',$wpdb->esc_like($table)))!==$table)
   return new WP_Error('ires_pdf_availability_unavailable','Archivio traduzioni non disponibile',['status'=>503]);

  // MySQL computes the English SHA-256 without transferring page texts.
  $rows=$wpdb->get_results($wpdb->prepare(
   "SELECT page_number,source_hash,SHA2(translated_text,256) AS translation_hash FROM `".esc_sql($table)."`
    WHERE publication_id=%d AND language='en' AND pdf_hash=%s AND TRIM(translated_text)<>'' ORDER BY page_number",
   $id,$hash));
  if(!is_array($rows))return new WP_Error('ires_pdf_availability_query','Impossibile leggere le traduzioni',['status'=>503]);
  $translated=[];
  foreach($rows as $item){
   $page=(int)$item->page_number;
   if($page<1||$page>100000)continue;
   $translated[$page]=['source_hash'=>strtolower((string)$item->source_hash),
    'translation_hash'=>strtolower((string)$item->translation_hash)];
  }
  $overlayPages=[];
  // OCR tables and classes are optional; saved English remains visible.
  if($translated&&class_exists('IRES_PS_OCR_Overlay')&&class_exists('IRES_PS_OCR_Workbench')){
   $overlays=IRES_PS_OCR_Overlay::table();
   if($wpdb->get_var($wpdb->prepare('SHOW TABLES LIKE %s',$wpdb->esc_like($overlays)))===$overlays){
    $approved=$wpdb->get_results($wpdb->prepare(
     "SELECT page_number,source_hash,translation_hash,source_blocks,blocks,approved_by FROM `".esc_sql($overlays)."`
      WHERE publication_id=%d AND language='en' AND pdf_hash=%s AND status='active' ORDER BY page_number",
     $id,$hash));
    foreach((is_array($approved)?$approved:[]) as $item){
     $page=(int)$item->page_number;
     if(!isset($translated[$page])||(int)$item->approved_by<1)continue;
     $saved=$translated[$page];
     if($item->source_hash!==''&&!hash_equals($saved['source_hash'],strtolower((string)$item->source_hash)))continue;
     if($item->translation_hash!==''&&!hash_equals($saved['translation_hash'],strtolower((string)$item->translation_hash)))continue;
     $blocks=json_decode((string)$item->blocks,true);
     if(!is_array($blocks)||!$blocks||((int)$item->source_blocks>0&&count($blocks)<(int)$item->source_blocks))continue;
     $overlayPages[]=$page;
    }
   }
  }
  $pages=array_keys($translated);
  sort($pages,SORT_NUMERIC);sort($overlayPages,SORT_NUMERIC);
  return rest_ensure_response(['schemaVersion'=>1,'publication_id'=>$id,'pdf_hash'=>$hash,
   'language'=>'en','translated_pages'=>$pages,'overlay_pages'=>$overlayPages]);
 }
 static function read($request){
  global $wpdb;
  $id=absint($request['publication_id']);$page=absint($request['page']);
  if(!$id||!$page||$page>100000||$request['language']!=='en'||get_post_type($id)!=='pubblicazione'||get_post_status($id)!=='publish')
   return new WP_Error('ires_pdf_scientific_invalid','Pubblicazione o pagina non valida',['status'=>404]);
  $pdf=self::publication_pdf($id);
  if(!empty($request['pdf_url'])&&!self::matches_pdf($id,(string)$request['pdf_url']))
   return new WP_Error('ires_pdf_scientific_mismatch','Il PDF non corrisponde alla pubblicazione',['status'=>409]);
  $table=$wpdb->prefix.'ires_ps_translated_pages';
  if($wpdb->get_var($wpdb->prepare('SHOW TABLES LIKE %s',$wpdb->esc_like($table)))!==$table)
   return new WP_Error('ires_pdf_scientific_unavailable','Archivio traduzioni non disponibile',['status'=>404]);
  $row=$wpdb->get_row($wpdb->prepare("SELECT pdf_hash,source_hash,translated_text FROM `".esc_sql($table)."` WHERE publication_id=%d AND page_number=%d AND language='en' LIMIT 1",$id,$page));
  if(!$row||trim((string)$row->translated_text)==='')return new WP_Error('ires_pdf_scientific_missing','Traduzione non disponibile',['status'=>404]);
  $current_hash=(string)($pdf['hash']??'');
  if(!$current_hash||!hash_equals(strtolower($current_hash),strtolower((string)$row->pdf_hash)))
   return new WP_Error('ires_pdf_scientific_stale','Traduzione riferita a una versione precedente del PDF',['status'=>404]);
  $text=(string)$row->translated_text;
  return rest_ensure_response(['publication_id'=>$id,'page'=>$page,'language'=>'en','pdf_hash'=>strtolower($current_hash),'translation'=>$text,'source'=>'ires-produzione-scientifica']);
 }
}

