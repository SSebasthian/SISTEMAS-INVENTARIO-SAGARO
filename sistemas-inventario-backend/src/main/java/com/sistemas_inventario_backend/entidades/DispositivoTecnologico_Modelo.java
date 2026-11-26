package com.sistemas_inventario_backend.entidades;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


@Entity
@Table(
        name = "dispositivotecnologico_modelo",
        uniqueConstraints = {
                @UniqueConstraint(
                        columnNames = {"descripcion", "marca_codigo", "tipo_codigo"}
                )
        })
@Getter
@Setter
@NoArgsConstructor
public class DispositivoTecnologico_Modelo {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long codigo;

    @Column(nullable = false)
    private String descripcion;
    private String rutaImagen;
    private Boolean activo = true;

    @ManyToOne
    @JoinColumn(name = "tipo_codigo")
    private DispositivoTecnologico_Tipo tipo;

    @ManyToOne
    @JoinColumn(name = "marca_codigo")
    private DispositivoTecnologico_Marca marca;
}




/*

INSERT INTO dispositivotecnologico_modelo
    (codigo, activo, descripcion, ruta_imagen, marca_codigo, tipo_codigo)
VALUES

    ##TORRE - DELL
    (1,  1, 'INSPIRON 530',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FINSPIRON_530.png?alt=media&token=650fba52-d5c1-47c2-a152-32150c2ed864', 1, 1),
    (2,  1, 'INSPIRON 545S',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FINSPIRON_545S.png?alt=media&token=ceeef11e-484b-41e9-9786-93f26590d8a6', 1, 1),
    (3,  1, 'INSPIRON 580S',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FINSPIRON_580S.png?alt=media&token=b5cf41e0-7357-4f99-928e-da6d889ec9e4', 1, 1),
    (4,  1, 'INSPIRON 620S',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FINSPIRON_620S.png?alt=media&token=97795e68-09c8-4c08-a178-a6f5f1bd1768', 1, 1),
    (5,  1, 'INSPIRON 660S',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FINSPIRON_660S.png?alt=media&token=e79af8fe-ca70-4931-8b0c-1451edfbec08', 1, 1),
    (6,  1, 'OPTIPLEX 3020',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FOPTIPLEX_3020.png?alt=media&token=0f3056fc-513c-4e2d-8f26-2a0d5bbc615a', 1, 1),
    (7,  1, 'OPTIPLEX 3050',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FOPTIPLEX_3050.png?alt=media&token=e8ff79cc-4eb1-4b8d-9511-b7f36dc9d7fd', 1, 1),
    (8,  1, 'OPTIPLEX 3060',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FOPTIPLEX_3060.png?alt=media&token=7d49f9d6-8f0e-44ab-ae1c-b07d26c87065', 1, 1),
    (9,  1, 'OPTIPLEX 3080',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FOPTIPLEX_3080.png?alt=media&token=7b68db6f-750d-4885-8b6c-efef0e2ec9d8', 1, 1),
    (10, 1, 'OPTIPLEX 3090',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FOPTIPLEX_3090.png?alt=media&token=75b67048-c0a8-45e8-8399-79474f9b0334', 1, 1),
    (11, 1, 'OPTIPLEX 3090 MICRO',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FOPTIPLEX_3090_MICRO.png?alt=media&token=a690f28e-deeb-40d6-9412-85ffd38787ad', 1, 1),
    (12, 1, 'VOSTRO 200',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FVOSTRO_200.png?alt=media&token=9e44ff33-0170-466f-81f9-31735369fb09', 1, 1),
    (13, 1, 'VOSTRO 220S',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FVOSTRO_220S.png?alt=media&token=cd11d606-03a7-4652-8393-7f0d57677bcc', 1, 1),
    (14, 1, 'VOSTRO 260S',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FVOSTRO_260S.png?alt=media&token=beb19f81-e705-4124-a391-80165a2a0728', 1, 1),
    (15, 1, 'VOSTRO 3250',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FVOSTRO_3250.png?alt=media&token=f3d9328a-97b1-46c3-83fc-9048f0d74de5', 1, 1),

    ##TORRE  - HEWLETT PACKARD

    (16, 1, 'PRO DESK 600 G1',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FPRO_DESK_600_G1.png?alt=media&token=ef45d1f4-5b91-4d27-a75f-a01a9d7c28b7', 2, 1),

    ##TORRE - LENOVO

    (17, 1, 'SFF V530S',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FSFF_V530S.png?alt=media&token=d258a03a-9b5a-47f2-88bb-7998f2823885', 3, 1),

    ##PORTATIL - ASUS

    (18, 1, 'VIVOBOOK M1503QA',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FVIVOBOOK_M1503QA.png?alt=media&token=ecda676b-35e5-4950-b88c-328ff9bb81e8', 4, 2),

     ##PORTATIL - DELL

    (19, 1, 'VOSTRO 3550',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FVOSTRO_3550.png?alt=media&token=c3c25a15-0af7-4380-8ad3-04140573ed8c', 5, 2),

    ##PORTATIL - HEWLETT PACKARD

    (20, 1, '245 G7',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2F245_G7.png?alt=media&token=988b9e65-b6ba-4835-99dd-43d3c0f4ed64', 6, 2),
    (21, 1, 'LAPTOP 15-GW0XXX',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FLAPTOP_15-GW0XXX.png?alt=media&token=40b8fcf4-0ac3-4378-91df-7173df1b4871', 6, 2),
    (22, 1, 'PRO BOOK 445 G8',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FPRO_BOOK_445_G8.png?alt=media&token=c9a4187b-7b44-4a0f-940c-ad8c281fcbb1', 6, 2),
    (23, 1, 'PRO BOOK 450 G8',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FPRO_BOOK_445_G8.png?alt=media&token=c9a4187b-7b44-4a0f-940c-ad8c281fcbb1', 6, 2),

    ##PORTATIL - LENOVO

    (24, 1, 'THINKPAD 21JQ',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FTHINKPAD_21JQ.png?alt=media&token=130947d6-6941-4f5c-9554-2e9bf94a137c', 7, 2),
    (25, 1, '80SX',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2F80SX.png?alt=media&token=1d4ce1b0-36cc-4128-998c-47c30575e2be', 7, 2),

    ##TODOENUNO - ASUS

    (26, 1, 'ZEN AIO 5401',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FZEN_AIO_0540.png?alt=media&token=f71faeb6-272f-49d1-9e66-7870ae5f070c', 8, 3),
    (27, 1, 'EXPERT CENTER AIO E540',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FEXPERT_CENTER_AIO_E540.png?alt=media&token=4cb826fc-88b4-495a-a168-0288ebf6000e', 8, 3),

    ##TODOENUNO - HEWLETT PACKARD

    (28, 1, '24-CB-1',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FDESKTOP_24-CB-1.png?alt=media&token=1f506451-e49e-4986-8147-47b8ddca9e74', 9, 3),
    (29, 1, 'PRO ONE 440',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FPRO_ONE_440.png?alt=media&token=e428632b-488f-4fb0-82c0-021d66bc6020', 9, 3),

    ##TODOENUNO - LENOVO

    (30, 1, 'F0G100T0LD',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FF0G100T0LD.png?alt=media&token=1679cebc-8d02-45a2-b50e-8f4071c1fd54', 10, 3),

    ##SERVIDOR - DELL

    (31, 1, 'POWER EDGE T300',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FPOWEREDGE_T300.png?alt=media&token=cfdb228f-0a35-4ff6-bcfb-d0690fc147a9', 11, 4),
    (32, 1, 'POWER EDGE T110 II',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FPOWEREDGE_T110_II.png?alt=media&token=2594ff3b-ae78-4d6e-afe6-731fdfeb4045', 11, 4),

    ##SERVIDOR - HEWLETT PACKARD

    (33, 1, 'PRO LIANT ML110 GEN9',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Equipos%2FPRO_LIANT_ML110_GEN9.png?alt=media&token=bb5dbc4f-e4d2-41dc-b48f-de41e615e377', 12, 4),

    ##CELULAR - KALLEY

    (34, 1, 'SILVER MAX PRO',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FSILVER_MAX_PRO.png?alt=media&token=73e22e95-0453-4d60-bc1b-8672595f6a75', 13, 5),
    (35, 1, 'BLACK G2',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FBLACK_6_2.png?alt=media&token=f0c4ad88-b580-4d9e-a60a-357c7f424e77', 13, 5),

    ##CELULAR - MOTOROLA

    (36, 1, 'E6 PLUS',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FE6_PLUS.png?alt=media&token=5869d1c8-ae36-457b-8044-edde6e278dc4', 14, 5),
    (37, 1, 'E6S XT2053-2',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FE6S-XT2053-2.png?alt=media&token=472d34b7-cc0e-4528-9b0d-f453cdbbd5e7', 14, 5),
    (38, 1, 'MOTO E6S',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FMOTO_E6S.png?alt=media&token=49e4f948-c1b1-4326-88fd-ffd17615c490', 14, 5),
    (39, 1, 'MOTO G04S',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FMOTO_G04S.png?alt=media&token=661be2ce-40a4-4c8d-bc4e-bea969829ebf', 14, 5),
    (40, 1, 'MOTO G05S',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FMOTO_G05S.png?alt=media&token=1fa2b502-9608-4bad-9289-8aab8241d979', 14, 5),
    (41, 1, 'MOTO G06',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FMOTO_G06.png?alt=media&token=f95cd07c-c863-47b2-a488-926f8472a0d4', 14, 5),
    (42, 1, 'MOTO G7 PLAY',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FMOTO_G7_PLAY.png?alt=media&token=30cd4536-7ad7-47a2-90ca-b3138b47693c', 14, 5),
    (43, 1, 'MOTO G84',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FMOTO_G84.png?alt=media&token=781f438b-41c3-4698-94a2-b738d38c912e', 14, 5),
    (44, 1, 'MOTO G84 5G',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FMOTO_G84_5G.png?alt=media&token=6520de76-994c-470f-a55c-fac17131fc48', 14, 5),

    ##CELULAR - NOKIA

    (45, 1, 'C01 PLUS',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FC01_PLUS.png?alt=media&token=22c8d23f-7ac4-44f3-bd1c-9d19ec7d88a2', 15, 5),

    ##CELULAR - SAMSUNG

    (46, 1, 'GALAXY A03',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FGALAXY_A03.png?alt=media&token=b7b8715e-f757-4a08-a795-77bde06b568b', 16, 5),
    (47, 1, 'GALAXY A03 CORE',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FGALAXY_A03_CORE.png?alt=media&token=6ac7c1e1-d7ca-42f0-864b-a83f1453d92b', 16, 5),
    (48, 1, 'GALAXY A12',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FGALAXY_A12.png?alt=media&token=30bcd18b-1509-4081-9ec8-5b641d8273c6', 16, 5),
    (49, 1, 'GALAXY A21S',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FGALAXY_A21S.png?alt=media&token=e4aa0dfe-16d8-4768-b944-0ed838f12e8d', 16, 5),
    (50, 1, 'GALAXY A26 5G',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FGALAXY_A26_5G.png?alt=media&token=d1b383d8-a3d3-46d1-aa57-89b1aea54bc7', 16, 5),

    ##CELULAR - XIAOMI

    (51, 1, 'REDMI 15C',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FREDMI_15C.png?alt=media&token=d46dbce7-8065-45c2-951a-1a9b19b628e2', 17, 5),

    ##TABLET - SAMSUNG

    (52, 1, 'GALAXY TAB A9',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FGALAXY_TAB_A9.png?alt=media&token=4f8541c0-17de-45a8-98d9-8d57033851f3', 18, 6),

    ##TABLET - HUAWEI

    (53, 1, 'B62-W09',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FB62-W09.png?alt=media&token=17b05a84-f131-4db5-af68-ceeceecaf603', 19, 6),

    ##TABLET - LENOVO

    (54, 1, 'TAB-7 TB-730AF',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FTAB-7_TB-7304F.png?alt=media&token=6d9d1d0c-90de-4b05-b420-e65782582206', 20, 6),
    (55, 1, 'TAB-M7 TB-7305F',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FTAB-M7_TB-7305F.png?alt=media&token=ee77d7a0-f467-4274-933a-65013c960976', 20, 6),
    (56, 1, 'TAB-M7 TB-7305X',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FTAB-M7_TB-7305X.png?alt=media&token=e3fb7b0f-bc46-4d13-bedc-384e83a0f194', 20, 6),
    (57, 1, 'TAB-M8 TB-300FU',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FTAB-M8_TB-300FU.png?alt=media&token=40df3754-ce62-4430-beff-14c1837d9dd7', 20, 6),
    (58, 1, 'TAB-M8 TB-8505FS',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FTAB-M8_TB-8505FS.png?alt=media&token=4452d5c7-8942-4be5-a1b3-6a984783c694', 20, 6),
    (59, 1, 'TAB-M8 TB-8505FX',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FTAB-M8_TB-8505FX.png?alt=media&token=7723773a-9c93-4dc5-b3a9-4c232a466251', 20, 6),
    (60, 1, 'TAB-M10 TB-328FU',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FTAB-M10_TB-328FU.png?alt=media&token=390e4b09-3a7a-4c8f-8889-ade4a01b7c6b', 20, 6),
    (61, 1, 'YOGA YT-X705F',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FYOGA_YT-X705F.png?alt=media&token=4e7763e9-c18e-4e63-95e2-58486e609992', 20, 6),
    (62, 1, 'YOGA YT3-850F',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FYOGA_YT3-850F.png?alt=media&token=f7f9624f-fc41-4b68-a995-bdccd5d640e4', 20, 6),

    ##TERMINAL - 3NSTAR

    (63, 1, 'DC0505',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FDC0505.png?alt=media&token=0623526e-b45b-452f-9f8b-3490fd835360', 21, 7),
    (64, 1, 'NUSTAR 5SX',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Telefonos%2FNUSTAR_5SX.png?alt=media&token=fd915f93-9d9d-41ab-86c3-b22435600a10', 21, 7),

    ##IMPRESORA INYECCION DE TINTA - EPSON

    (65, 1, 'L210',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FL210.png?alt=media&token=d6552b37-63e7-4399-93ec-5827ad576836', 22, 8),
    (66, 1, 'L220',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FL220.png?alt=media&token=b03cf8a6-ca7f-4404-8acc-72aa458e2078', 22, 8),
    (67, 1, 'L355',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FL355.png?alt=media&token=6eb6056f-8afb-4e7f-823c-f8e22fdee2ac', 22, 8),
    (68, 1, 'L365',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FL365.png?alt=media&token=ad4d5cfe-d3b0-430f-af1f-4b7c1f07aee6', 22, 8),
    (69, 1, 'L380',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FL380.png?alt=media&token=90459529-4f71-4b4d-b0b1-367ad78a8b59', 22, 8),
    (70, 1, 'L3110',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FL3110.png?alt=media&token=44651979-f958-4333-a9ff-6c087c28ad73', 22, 8),
    (71, 1, 'L3150',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FL3150.png?alt=media&token=cfb714e0-1ff0-4606-8f3b-c5cea47a4c86', 22, 8),
    (72, 1, 'L3210',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FL3210.png?alt=media&token=318d2263-1f9b-4390-bf91-438b1ba97728', 22, 8),
    (73, 1, 'L4160',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FL4160.png?alt=media&token=8b3f0453-ed43-40fa-8e67-a42daeadac3b', 22, 8),
    (74, 1, 'L4260',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FL4260.png?alt=media&token=8448ef53-76bb-407b-9542-241e7969c259', 22, 8),

    ##IMPRESORA LASER - KYOCERA

    (75, 1, 'ECOSYS M2540',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FECOSYS_M2540.png?alt=media&token=6143359d-aaee-40a8-85a1-a4c91d7934e1', 23, 9),
    (76, 1, 'ECOSYS M3550',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FECOSYS_M3550.png?alt=media&token=302df27f-5c58-4931-ba21-a61a6dcedeec', 23, 9),
    (77, 1, 'ECOSYS M3560',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FECOSYS_M3560.png?alt=media&token=469eaa62-ff37-4c56-8203-715c70799f2e', 23, 9),
    (78, 1, 'ECOSYS P3045',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FECOSYS_P3045.png?alt=media&token=ffd94080-8fd3-4dd2-ab82-ccf2f220d64c', 23, 9),
    (79, 1, 'FS-2100',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FFS-2100.png?alt=media&token=a5ec02cf-20ed-4ee1-a3dd-5bd9139783ed', 23, 9),
    (80, 1, 'FS-3640',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FFS-3640.png?alt=media&token=d9db3754-ac8d-4ec5-9cc7-57ca538c815b', 23, 9),
    (81, 1, 'FS-4200',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FFS-4200.png?alt=media&token=02c5079d-0a35-49f1-9e09-6837619bfe49', 23, 9),
    (82, 1, 'M250DW',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FM250DW.png?alt=media&token=580984d4-6a7c-46c0-abfa-501982c758a1', 23, 9),
    (83, 1, 'P3155DN',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FP3155DN.png?alt=media&token=5c3e6022-0dc2-452e-b31c-2f41d21c7920', 23, 9),
    (84, 1, 'P3145DN',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FP3145DN.png?alt=media&token=0bc65ca3-1322-4833-8253-14c9a387d399', 23, 9),

    ##IMPRESORA LASER - TOSHIBA

    (85, 1, 'E-STUDIO 3508A',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FE-STUDIO_3508A.png?alt=media&token=accdd94b-e0be-4fa7-bc48-33d8d0c9c8ba', 24, 9),

    ##IMPRESORA LASER - HEWLETT PACKARD

    (86, 1, 'LASERJET P1102W',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FLASERJET_P1102W.png?alt=media&token=668fb9c5-cf89-4b9e-b9dc-07ffcfc19af4', 25, 9),
    (87, 1, 'LASERJET M1212',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FLASERJET_M1212.png?alt=media&token=ebe0f939-637c-4e61-b043-d18cc1b31b52', 25, 9),

    ##IMPRESORA ESCANER - CANON

    (88, 1, 'DR-C240',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FDR-C240.png?alt=media&token=6108155b-4be2-4456-813c-ba19b8f8b88a', 26, 10),
    (89, 1, 'DR-M160 II',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FDR-M160_II.png?alt=media&token=d6cace3e-efdf-4e88-acb1-ea78cd5afa8c', 26, 10),

    ##IMPRESORA MATRIX - DELL

    (90, 1, 'FX-1170',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FFX-1170.png?alt=media&token=e03d77b9-261f-4721-b206-acfed9251eeb', 27, 11),
    (91, 1, 'FX-2180',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FFX-2180.png?alt=media&token=6f5dc618-6a7c-4f66-875a-4606bea3644f', 27, 11),
    (92, 1, 'LQ-2090 II PB34A',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FLQ-2090_II_PB34A.png?alt=media&token=14ac83e3-bed5-4382-8e1a-ca37302078c7', 27, 11),

    ##IMPRESORA ETIQUETA - ZEBRA

    (93, 1, 'GK420T',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FGK420T.png?alt=media&token=f4367f34-562a-47ef-9f55-94ce421d9e4d', 28, 12),
    (94, 1, 'S4M',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FS4M.png?alt=media&token=712d86e7-5271-4a84-be21-81ddc852cd4f', 28, 12),
    (95, 1, 'ZD230',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FZD230.png?alt=media&token=61dc6e9c-4c53-42aa-b0a0-c2bb34733076', 28, 12),
    (96, 1, 'ZT210',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FZT210.png?alt=media&token=5e9f53b4-f73c-49f1-8703-dba42705f01c', 28, 12),
    (97, 1, 'ZT230',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FZT230.png?alt=media&token=86b5d525-a358-45e6-a663-85b06b1dce6e', 28, 12),
    (98, 1, 'ZT410',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FZT410.png?alt=media&token=6486e288-ea8f-4bca-b52d-2bb60fad0753', 28, 12),
    (99, 1, 'ZT510',
     'https://firebasestorage.googleapis.com/v0/b/sistemas-inventario.firebasestorage.app/o/Impresoras%2FZT510.png?alt=media&token=03464ce2-a7da-4b36-81b3-750f314c614b', 28, 12);


ALTER TABLE dispositivotecnologico_modelo AUTO_INCREMENT = 1;


 */